// AssignmentDetailPage — даалгаврын дэлгэрэнгүй (багш: submissions, сурагч: эхлэх/үр дүн)
import React, { useState, useEffect, useRef } from 'react';
import Viewer from 'viewerjs';
import 'viewerjs/dist/viewer.css';
import { useParams, useOutletContext, useNavigate } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/Table';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import {
  PlayCircle, CheckCircle, Clock, Award,
  Users, BarChart3, Trophy, FileSpreadsheet,
} from 'lucide-react';
import AppBreadcrumb from '../components/common/AppBreadcrumb';
import {
  getMySubmission, getSubmissions, getAssignmentProgress,
  startAssignment, gradeSubmission, sendSubmissionFeedback,
} from '../services/clubAssignmentService';
import apiClient from '../api/axiosConfig';
import AssignmentAnswersImport from '../components/clubs/AssignmentAnswersImport';
import LivePreview from '../components/LivePreview.jsx';

const STATUS_LABELS = {
  not_started: { label: 'Эхлээгүй', bg: 'secondary' },
  in_progress: { label: 'Явагдаж байна', bg: 'warning' },
  submitted: { label: 'Илгээсэн', bg: 'info' },
  graded: { label: 'Үнэлэгдсэн', bg: 'success' },
};

const AssignmentDetailPage = () => {
  const { assignmentId } = useParams();
  const { clubData, isTeacherOrAdmin, showToast } = useOutletContext();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mySubmission, setMySubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [progress, setProgress] = useState(null);
  const [startingQuiz, setStartingQuiz] = useState(false);

  // Grade modal
  const [gradeModal, setGradeModal] = useState(null); // submission object
  const [gradeForm, setGradeForm] = useState({ score: '', teacher_comment: '' });
  const [grading, setGrading] = useState(false);
  const [gradeAnswers, setGradeAnswers] = useState(null); // null = ачаалж байна
  const [gradeAnswersError, setGradeAnswersError] = useState('');
  const answersRef = useRef(null);
  const [aiChecks, setAiChecks] = useState({}); // answer_id → {loading, result, error}

  const VERDICTS = {
    correct: { label: 'Зөв', bg: 'success' },
    partial: { label: 'Хэсэгчлэн зөв', bg: 'warning' },
    incorrect: { label: 'Буруу', bg: 'danger' },
    unclear: { label: 'Тодорхойгүй', bg: 'secondary' },
  };

  const runAiCheck = async (answer) => {
    setAiChecks((m) => ({ ...m, [answer.id]: { loading: true } }));
    try {
      const r = await apiClient.post(`/api/club-assignments/${assignmentId}/ai_check_answer/`, {
        submission_id: gradeModal.id,
        answer_id: answer.id,
      });
      setAiChecks((m) => ({ ...m, [answer.id]: { result: r.data } }));
    } catch (err) {
      setAiChecks((m) => ({
        ...m,
        [answer.id]: { error: err.response?.data?.detail || 'AI шалгалт амжилтгүй боллоо' },
      }));
    }
  };

  // Хариултын зургуудыг постын зураг шиг viewerjs-ээр (томруулах/эргүүлэх) харуулна
  useEffect(() => {
    if (!answersRef.current || !gradeAnswers || !gradeAnswers.some((a) => a.image_url)) return undefined;
    const count = gradeAnswers.filter((a) => a.image_url).length;
    const viewer = new Viewer(answersRef.current, {
      filter: (img) => img.classList.contains('answer-image'),
      toolbar: {
        zoomIn: 1, zoomOut: 1, oneToOne: 1, reset: 1,
        prev: count > 1 ? 1 : 0, play: 0, next: count > 1 ? 1 : 0,
        rotateLeft: 1, rotateRight: 1, flipHorizontal: 0, flipVertical: 0,
      },
      navbar: count > 1,
      title: false,
      zIndex: 2100,
    });
    return () => viewer.destroy();
  }, [gradeAnswers]);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        // Get assignment detail
        const res = await apiClient.get(`/api/club-assignments/${assignmentId}/`);
        setAssignment(res.data);

        // Өөрийн submission авах (багш, сурагч хамаагүй)
        try {
          const sub = await getMySubmission(assignmentId);
          setMySubmission(sub);
        } catch { /* no submission yet */ }

        if (isTeacherOrAdmin) {
          // Teacher: get submissions + progress
          const [subs, prog] = await Promise.all([
            getSubmissions(assignmentId),
            getAssignmentProgress(assignmentId),
          ]);
          setSubmissions(subs);
          setProgress(prog);
        }
      } catch {
        showToast?.('Даалгавар олдсонгүй', 'danger');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [assignmentId, isTeacherOrAdmin]);

  const handleStart = async () => {
    try {
      setStartingQuiz(true);
      const result = await startAssignment(assignmentId);
      if (assignment.quiz_uuid && result.answer_sheet_id) {
        navigate(`/quiz/${assignment.quiz_uuid}/take`);
      }
    } catch (err) {
      if (err.response?.data?.answer_sheet_id && assignment.quiz_uuid) {
        navigate(`/quiz/${assignment.quiz_uuid}/take`);
      } else {
        showToast?.(err.response?.data?.detail || 'Алдаа гарлаа', 'danger');
      }
    } finally {
      setStartingQuiz(false);
    }
  };

  const handleContinue = () => {
    if (assignment.quiz_uuid) navigate(`/quiz/${assignment.quiz_uuid}/take`);
  };

  const handleViewResult = () => {
    const sheetId = mySubmission?.answer_sheet_id || mySubmission?.answer_sheet;
    if (assignment.quiz_uuid && sheetId) {
      navigate(`/quiz/${assignment.quiz_uuid}/result/${sheetId}`);
    }
  };

  const openGradeModal = (sub) => {
    setGradeModal(sub);
    setGradeForm({
      score: sub.score ?? '',
      teacher_comment: sub.teacher_comment || '',
    });
    setGradeAnswers(null);
    setGradeAnswersError('');
    setAiChecks({});
    apiClient
      .get(`/api/club-assignments/${assignmentId}/submission_answers/`, {
        params: { submission_id: sub.id },
      })
      .then((r) => setGradeAnswers(r.data?.answers || []))
      .catch((err) => {
        setGradeAnswers([]);
        setGradeAnswersError(err.response?.data?.detail || 'Хариултыг ачаалж чадсангүй');
      });
  };

  const refreshSubmissions = async () => {
    const [subs, prog] = await Promise.all([
      getSubmissions(assignmentId),
      getAssignmentProgress(assignmentId),
    ]);
    setSubmissions(subs);
    setProgress(prog);
  };

  const handleFeedback = async (reopen) => {
    try {
      setGrading(true);
      await sendSubmissionFeedback(assignmentId, {
        submission_id: gradeModal.id,
        teacher_comment: gradeForm.teacher_comment,
        reopen,
      });
      showToast?.(reopen ? 'Засуулахаар буцаалаа' : 'Тайлбар илгээгдлээ', 'success');
      setGradeModal(null);
      await refreshSubmissions();
    } catch (err) {
      showToast?.(err.response?.data?.detail || 'Алдаа гарлаа', 'danger');
    } finally {
      setGrading(false);
    }
  };

  const handleGrade = async () => {
    try {
      setGrading(true);
      await gradeSubmission(assignmentId, {
        submission_id: gradeModal.id,
        score: gradeForm.score !== '' ? parseInt(gradeForm.score) : null,
        teacher_comment: gradeForm.teacher_comment,
      });
      showToast?.('Амжилттай үнэлэгдлээ', 'success');
      setGradeModal(null);
      await refreshSubmissions();
    } catch (err) {
      showToast?.(err.response?.data?.detail || 'Алдаа гарлаа', 'danger');
    } finally {
      setGrading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" size="sm" />
      </div>
    );
  }

  if (!assignment) return null;

  const now = new Date();
  const isExpired = assignment.deadline && new Date(assignment.deadline) < now;

  return (
    <div className="container-fluid">
      {/* Breadcrumb + leaderboard */}
      <div className="d-flex align-items-center justify-content-between mb-2">
        <AppBreadcrumb items={[
          { label: 'Клубууд', to: '/clubs' },
          { label: clubData?.name || 'Клуб', to: `/clubs/${clubData?.id}` },
          { label: 'Даалгаврууд', to: `/clubs/${clubData?.id}/assignments` },
          { label: assignment?.title || '…' },
        ]} />
        {isTeacherOrAdmin && (
          <Button
            variant="outline-warning"
            size="sm"
            onClick={() => navigate(`/clubs/${clubData?.id}/assignments/${assignmentId}/leaderboard`)}
          >
            <Trophy size={14} className="me-1" />Дүнгийн жагсаалт
          </Button>
        )}
      </div>

      {/* Assignment info */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <h5 className="mb-2">{assignment.title}</h5>
          {assignment.description && (
            <p className="text-muted small mb-2">{assignment.description}</p>
          )}
          <div className="d-flex align-items-center gap-3 flex-wrap small text-muted">
            {assignment.quiz_title && (
              <span>Сорил: <strong>{assignment.quiz_title}</strong></span>
            )}
            {assignment.deadline && (
              <span className="d-flex align-items-center gap-1">
                <Clock size={12} />
                {new Date(assignment.deadline).toLocaleString('mn-MN')}
                {isExpired && !assignment.allow_late && (
                  <Badge bg="danger" className="ms-1 small">Дууссан</Badge>
                )}
              </span>
            )}
            {assignment.max_score > 0 && (
              <span>Дээд оноо: {assignment.max_score}</span>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Quiz start/continue/result — багш, сурагч хамаагүй */}
      {assignment.quiz_uuid && (
        <Card className="shadow-sm mb-3">
          <Card.Body className="text-center py-4">
            {!mySubmission && (
              <>
                <p className="text-muted mb-3">Та энэ даалгаврыг эхлүүлээгүй байна.</p>
                <Button
                  variant="primary"
                  onClick={handleStart}
                  disabled={startingQuiz || (isExpired && !assignment.allow_late)}
                >
                  {startingQuiz ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <><PlayCircle size={16} className="me-1" />Даалгавар эхлэх</>
                  )}
                </Button>
              </>
            )}
            {mySubmission?.status === 'in_progress' && (
              <>
                <Badge bg="warning" className="mb-3">Явагдаж байна</Badge>
                {mySubmission.teacher_comment && (
                  <div className="text-start border rounded p-2 mb-3 small" style={{ whiteSpace: 'pre-wrap' }}>
                    <strong>Багшийн тайлбар:</strong> {mySubmission.teacher_comment}
                  </div>
                )}
                <br />
                <Button variant="warning" onClick={handleContinue}>
                  <PlayCircle size={16} className="me-1" />Үргэлжлүүлэх
                </Button>
              </>
            )}
            {mySubmission?.status === 'submitted' && (
              <>
                <Badge bg="info" className="mb-2">Илгээсэн</Badge>
                {mySubmission.teacher_comment && (
                  <div className="text-start border rounded p-2 mb-3 small" style={{ whiteSpace: 'pre-wrap' }}>
                    <strong>Багшийн тайлбар:</strong> {mySubmission.teacher_comment}
                  </div>
                )}
                <p className="text-muted small mb-3">
                  Таны хариулт илгээгдсэн. Багш шалгахыг хүлээж байна.
                  {mySubmission.score != null && mySubmission.max_score > 0 && (
                    <> Автомат оноо: <strong>{mySubmission.score}</strong>/{mySubmission.max_score}</>
                  )}
                </p>
                <Button variant="outline-info" size="sm" onClick={handleViewResult}>
                  <CheckCircle size={14} className="me-1" />Хариултаа харах
                </Button>
                {mySubmission.can_edit && (
                  <Button variant="outline-secondary" size="sm" className="ms-2" onClick={handleContinue}>
                    Хариултаа засах
                  </Button>
                )}
                {mySubmission.can_edit && (
                  <p className="text-muted small mt-2 mb-0">
                    Засаж дуусаад «Дуусгах» товчийг дахин дарж илгээнэ үү.
                  </p>
                )}
              </>
            )}
            {mySubmission?.status === 'graded' && (
              <>
                <Badge bg="success" className="mb-2">
                  <Award size={12} className="me-1" />Үнэлэгдсэн
                </Badge>
                <h3 className="text-success mb-2">
                  {mySubmission.score}/{mySubmission.max_score}
                </h3>
                {mySubmission.teacher_comment && (
                  <div className="text-start border rounded p-2 mb-3 small" style={{ whiteSpace: 'pre-wrap' }}>
                    <strong>Багшийн тайлбар:</strong> {mySubmission.teacher_comment}
                  </div>
                )}
                <Button variant="outline-success" size="sm" onClick={handleViewResult}>
                  <CheckCircle size={14} className="me-1" />Хариултаа харах
                </Button>
              </>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Teacher view — progress + submissions table */}
      {isTeacherOrAdmin && (
        <>
          {/* Progress summary */}
          {progress && (
            <Card className="shadow-sm mb-3">
              <Card.Body>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <BarChart3 size={16} />
                  <span className="fw-semibold small">Явц</span>
                </div>
                <div className="d-flex gap-4 small text-muted flex-wrap">
                  <span><Users size={12} className="me-1" />Нийт гишүүд: {progress.total_students}</span>
                  <span>Эхэлсэн: {progress.started}</span>
                  <span>Илгээсэн: {progress.submitted}</span>
                  <span>Үнэлэгдсэн: {progress.graded}</span>
                  {progress.average_score != null && (
                    <span>Дундаж оноо: <strong>{progress.average_score}</strong></span>
                  )}
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Excel import/export */}
          {assignment.quiz && (
            <Card className="shadow-sm mb-3">
              <Card.Header
                className="bg-white border-bottom py-2 d-flex align-items-center gap-2"
                role="button"
                onClick={() => document.getElementById('excel-section')?.classList.toggle('d-none')}
                style={{ cursor: 'pointer' }}
              >
                <FileSpreadsheet size={16} className="text-success" />
                <span className="fw-semibold small">Excel-ээр хариулт оруулах / татах</span>
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="ms-auto py-0 px-2"
                  style={{ fontSize: 11 }}
                  onClick={e => { e.stopPropagation(); navigate(`/clubs/${clubData?.id}/assignments/${assignmentId}/flexible-import`); }}
                >
                  <FileSpreadsheet size={11} className="me-1" />Ханбогд / Remark оруулах
                </Button>
              </Card.Header>
              <div id="excel-section" className="d-none">
                <Card.Body className="p-0">
                  <AssignmentAnswersImport
                    assignmentId={assignmentId}
                    clubId={clubData?.id}
                  />
                </Card.Body>
              </div>
            </Card>
          )}

          {/* Submissions table */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <span className="fw-semibold small">Хариултууд ({submissions.length})</span>
            </Card.Header>
            {submissions.length === 0 ? (
              <Card.Body className="text-center text-muted small py-3">
                Одоогоор хариулт ирээгүй байна.
              </Card.Body>
            ) : (
              <Table responsive hover size="sm" className="mb-0">
                <thead>
                  <tr className="small">
                    <th>Сурагч</th>
                    <th>Төлөв</th>
                    <th>Оноо</th>
                    <th>Хугацаа</th>
                    <th>Илгээсэн</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map(sub => {
                    const si = STATUS_LABELS[sub.status] || STATUS_LABELS.not_started;
                    const t = sub.time_spent;
                    const timeStr = t != null
                      ? t < 60 ? `${t}с` : `${Math.floor(t / 60)}м ${t % 60}с`
                      : '—';
                    return (
                      <tr key={sub.id} className="small">
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {sub.student_picture ? (
                              <img
                                src={sub.student_picture}
                                alt=""
                                className="rounded-circle"
                                style={{ width: 24, height: 24, objectFit: 'cover' }}
                              />
                            ) : (
                              <div
                                className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white"
                                style={{ width: 24, height: 24, fontSize: '0.7rem' }}
                              >
                                {(sub.student_name || sub.student_username || '?')[0]}
                              </div>
                            )}
                            <span>{sub.student_name || sub.student_username}</span>
                          </div>
                        </td>
                        <td>
                          <Badge bg={si.bg} className="small">{si.label}</Badge>
                        </td>
                        <td>
                          {sub.score != null ? `${sub.score}/${sub.max_score || '?'}` : '—'}
                        </td>
                        <td className="text-nowrap text-muted">{timeStr}</td>
                        <td>
                          {sub.submitted_at
                            ? new Date(sub.submitted_at).toLocaleString('mn-MN', {
                              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                            })
                            : '—'}
                        </td>
                        <td>
                          {sub.status === 'in_progress' && (
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="py-0 px-2"
                              onClick={() => openGradeModal(sub)}
                            >
                              Харах
                            </Button>
                          )}
                          {(sub.status === 'submitted' || sub.status === 'graded') && (
                            <Button
                              variant={sub.status === 'graded' ? 'outline-success' : 'outline-primary'}
                              size="sm"
                              className="py-0 px-2"
                              onClick={() => openGradeModal(sub)}
                            >
                              {sub.status === 'graded' ? 'Засах' : 'Үнэлэх'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            )}
          </Card>
        </>
      )}

      {/* Grade Modal */}
      <Modal show={!!gradeModal} onHide={() => setGradeModal(null)} centered size="lg" scrollable enforceFocus={false}>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6">
            {gradeModal?.status === 'in_progress' ? 'Дуусаагүй хариулт' : 'Үнэлэх'} — {gradeModal?.student_name || gradeModal?.student_username}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3" ref={answersRef}>
            <div className="small fw-medium mb-2">Сурагчийн хариулт</div>
            {gradeAnswers === null ? (
              <div className="text-center py-3"><Spinner animation="border" size="sm" /></div>
            ) : gradeAnswersError ? (
              <div className="text-danger small">{gradeAnswersError}</div>
            ) : gradeAnswers.length === 0 ? (
              <div className="text-muted small">Хариулт, хавсаргасан файл алга.</div>
            ) : (
              gradeAnswers.map((a, i) => {
                const prev = gradeAnswers[i - 1];
                const showProblem = !prev || prev.problem_id !== a.problem_id;
                return (
                  <div key={a.id} className={showProblem ? 'border rounded p-2 mb-2' : 'border rounded p-2 mb-2 ms-3'}>
                    {showProblem && (
                      <div className="mb-2 pb-2 border-bottom small">
                        <div className="fw-medium text-muted mb-1">
                          {a.problem_title || `Бодлого ${a.problem_order ?? ''}`}
                        </div>
                        {a.problem_statement && <LivePreview content={a.problem_statement} />}
                        {a.problem_answer && (
                          <div className="mt-1 text-success">Жишиг хариулт: <LivePreview content={a.problem_answer} /></div>
                        )}
                        <div className="fw-medium mt-2">Сурагчийн хариулт:</div>
                      </div>
                    )}
                    {(a.value || a.label) ? (
                      <div className="small" style={{ whiteSpace: 'pre-wrap' }}>
                        {a.label && <Badge bg="secondary" className="me-1">{a.label}</Badge>}
                        {a.value}
                      </div>
                    ) : (
                      <div className="text-muted small">(текст хариулт алга)</div>
                    )}
                    {a.image_url && (
                      <div className="mt-2">
                        <img src={a.image_url} alt="Хариултын зураг" title="Томруулах / эргүүлэх"
                          className="answer-image img-fluid rounded border"
                          style={{ maxHeight: 480, cursor: 'zoom-in' }} />
                      </div>
                    )}
                    {(() => {
                      const chk = aiChecks[a.id];
                      const v = chk?.result && (VERDICTS[chk.result.verdict] || VERDICTS.unclear);
                      return (
                        <div className="mt-2">
                          <Button variant="outline-secondary" size="sm" className="py-0 px-2"
                            disabled={chk?.loading} onClick={() => runAiCheck(a)}>
                            {chk?.loading ? (
                              <><Spinner animation="border" size="sm" className="me-1" />AI шалгаж байна… (~30с)</>
                            ) : chk?.result ? 'AI-аар дахин шалгах' : '🤖 AI тусламж: зөв эсэхийг шалгах'}
                          </Button>
                          {chk?.error && <div className="text-danger small mt-1">{chk.error}</div>}
                          {chk?.result && (
                            <div className="mt-2 p-2 rounded small" style={{ background: '#f6f7f9' }}>
                              <div className="mb-1">
                                <Badge bg={v.bg} className="me-2">{v.label}</Badge>
                                {chk.result.final_answer_correct === true && <span className="text-success">Эцсийн хариу зөв</span>}
                                {chk.result.final_answer_correct === false && <span className="text-danger">Эцсийн хариу буруу</span>}
                              </div>
                              {chk.result.summary && <LivePreview content={chk.result.summary} />}
                              {chk.result.issues?.length > 0 && (
                                <ul className="mb-1 mt-1 ps-3">
                                  {chk.result.issues.map((it, k) => (
                                    <li key={k}><LivePreview content={it} /></li>
                                  ))}
                                </ul>
                              )}
                              <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                                AI-ийн санал — алдаатай байж болно, эцсийн шийдвэрийг багш гаргана.
                                {!chk.result.used_image && ' (Зураг уншигдаагүй, зөвхөн текстээр шалгасан.)'}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                );
              })
            )}
          </div>
          {gradeModal?.status !== 'in_progress' && <Form.Group className="mb-3">
            <Form.Label className="small fw-medium">Оноо</Form.Label>
            <Form.Control
              type="number"
              size="sm"
              value={gradeForm.score}
              onChange={e => setGradeForm(f => ({ ...f, score: e.target.value }))}
              placeholder={`Дээд: ${assignment?.max_score || 100}`}
              min={0}
            />
          </Form.Group>}
          <Form.Group className="mb-3">
            <Form.Label className="small fw-medium">Тайлбар</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              size="sm"
              value={gradeForm.teacher_comment}
              onChange={e => setGradeForm(f => ({ ...f, teacher_comment: e.target.value }))}
              placeholder="Багшийн тайлбар (заавал биш)"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={() => setGradeModal(null)}>
            Болих
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => handleFeedback(false)}
            disabled={grading || !gradeForm.teacher_comment.trim()}
          >
            Зөвхөн тайлбар илгээх
          </Button>
          {gradeModal?.status !== 'in_progress' && (
            <>
              <Button
                variant="outline-warning"
                size="sm"
                onClick={() => handleFeedback(true)}
                disabled={grading || !gradeForm.teacher_comment.trim() || !gradeModal?.answer_sheet}
              >
                Засуулахаар буцаах
              </Button>
              <Button variant="primary" size="sm" onClick={handleGrade} disabled={grading}>
                {grading ? <Spinner animation="border" size="sm" /> : 'Үнэлэх'}
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AssignmentDetailPage;
