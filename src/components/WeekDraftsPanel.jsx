// Ирэх долоо хоногуудын танилцуулах постын ноорог — багш хянах, засах, батлах
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import Form from 'react-bootstrap/Form';
import ListGroup from 'react-bootstrap/ListGroup';
import { ClipboardCheck, Check, X, RotateCcw, Pencil, ArrowUp, ArrowDown, Trash2, Plus, Sparkles, ExternalLink } from 'lucide-react';
import LivePreview from './LivePreview';
import { getWeekDrafts, updateWeekDraft, prepareWeekDraft } from '../services/clubService';

const STATUS_VARIANT = {
  generating: 'info',
  pending: 'warning',
  approved: 'success',
  rejected: 'secondary',
  published: 'primary',
  failed: 'danger',
};

const stripPst = (s) => (s || '').replace(/\[pst(i)?\][\s\S]*?\[\/pst\1\]/g, ' (зураг) ');

const formatDate = (iso) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('mn-MN', { month: 'long', day: 'numeric', weekday: 'short' });
};

const ProblemRow = ({ problem, index, editing, onUp, onDown, onRemove, isFirst, isLast }) => (
  <ListGroup.Item className="px-2 py-2">
    <div className="d-flex align-items-start gap-2">
      <span className="small fw-semibold text-muted flex-shrink-0" style={{ minWidth: '4.2rem' }}>
        Жишээ {index + 1}
      </span>
      <div className="flex-grow-1 small" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-center gap-1 flex-wrap mb-1">
          <Link to={problem.uuid ? `/problem/${problem.uuid}` : "#"} target="_blank" className="text-decoration-none">
            #{problem.id}{problem.title ? ` · ${problem.title}` : ''}
          </Link>
          {problem.ai_generated && <Badge bg="light" text="dark" className="fw-normal">AI үүсгэсэн</Badge>}
        </div>
        <div style={{ maxHeight: '7.5rem', overflow: 'hidden' }}>
          <LivePreview content={stripPst(problem.statement)} />
        </div>
      </div>
      {editing && (
        <div className="d-flex flex-column gap-1 flex-shrink-0">
          <Button size="sm" variant="outline-secondary" className="py-0 px-1" disabled={isFirst} onClick={onUp} title="Дээш">
            <ArrowUp size={12} />
          </Button>
          <Button size="sm" variant="outline-secondary" className="py-0 px-1" disabled={isLast} onClick={onDown} title="Доош">
            <ArrowDown size={12} />
          </Button>
          <Button size="sm" variant="outline-danger" className="py-0 px-1" onClick={onRemove} title="Хасах">
            <Trash2 size={12} />
          </Button>
        </div>
      )}
    </div>
  </ListGroup.Item>
);

const DraftEditor = ({ clubId, week, onSaved, showToast }) => {
  const draft = week.draft;
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(draft.content);
  const [problems, setProblems] = useState(draft.problems);
  const [newId, setNewId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) {
      setContent(draft.content);
      setProblems(draft.problems);
    }
  }, [draft, editing]);

  const call = async (data, okMsg) => {
    setBusy(true);
    try {
      await updateWeekDraft(clubId, draft.id, data);
      showToast?.(okMsg, 'success');
      setEditing(false);
      onSaved();
    } catch (err) {
      showToast?.(err.response?.data?.detail || 'Хадгалахад алдаа гарлаа', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const move = (i, delta) => {
    const next = [...problems];
    [next[i], next[i + delta]] = [next[i + delta], next[i]];
    setProblems(next);
  };

  const addProblem = () => {
    const id = parseInt(newId, 10);
    if (!id || problems.some(p => p.id === id)) return;
    // Нэр/нөхцөлийг хадгалсны дараа серверээс авна
    setProblems([...problems, { id, title: '', statement: '(хадгалсны дараа харагдана)', ai_generated: false }]);
    setNewId('');
  };

  const save = (extra = {}) => call(
    { content, problem_ids: problems.map(p => p.id), ...extra },
    extra.status === 'approved' ? 'Хадгалж баталлаа' : 'Хадгаллаа',
  );

  const readOnly = draft.status === 'published';

  return (
    <div className="mt-2">
      {editing ? (
        <>
          <Form.Control
            as="textarea"
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="small font-monospace mb-2"
          />
          <div className="small text-muted mb-1">Урьдчилан харах:</div>
          <div className="border rounded p-2 mb-2 bg-light">
            <LivePreview content={content} />
          </div>
        </>
      ) : (
        <div className="border rounded p-2 mb-2">
          <LivePreview content={draft.content} />
        </div>
      )}

      <div className="small fw-semibold mb-1">Бодлогууд ({problems.length})</div>
      {problems.length === 0 ? (
        <div className="small text-muted mb-2">Бодлого алга</div>
      ) : (
        <ListGroup className="mb-2">
          {problems.map((p, i) => (
            <ProblemRow
              key={p.id}
              problem={p}
              index={i}
              editing={editing}
              isFirst={i === 0}
              isLast={i === problems.length - 1}
              onUp={() => move(i, -1)}
              onDown={() => move(i, 1)}
              onRemove={() => setProblems(problems.filter(x => x.id !== p.id))}
            />
          ))}
        </ListGroup>
      )}
      {editing && (
        <div className="d-flex gap-2 mb-2">
          <Form.Control
            size="sm"
            type="number"
            placeholder="Бодлогын ID"
            value={newId}
            onChange={(e) => setNewId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addProblem()}
            style={{ maxWidth: '160px' }}
          />
          <Button size="sm" variant="outline-primary" onClick={addProblem} disabled={!newId}>
            <Plus size={14} className="me-1" />Нэмэх
          </Button>
        </div>
      )}

      {!readOnly && (
        <div className="d-flex gap-2 flex-wrap">
          {editing ? (
            <>
              <Button size="sm" variant="success" disabled={busy} onClick={() => save({ status: 'approved' })}>
                <Check size={14} className="me-1" />Хадгалж батлах
              </Button>
              <Button size="sm" variant="primary" disabled={busy} onClick={() => save()}>Хадгалах</Button>
              <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => setEditing(false)}>Болих</Button>
            </>
          ) : (
            <>
              {draft.status !== 'approved' && draft.status !== 'rejected' && draft.content && (
                <Button size="sm" variant="success" disabled={busy}
                  onClick={() => call({ status: 'approved' }, 'Баталлаа')}>
                  <Check size={14} className="me-1" />Батлах
                </Button>
              )}
              {draft.content && (
                <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => setEditing(true)}>
                  <Pencil size={14} className="me-1" />Засах
                </Button>
              )}
              {draft.status === 'rejected' ? (
                <Button size="sm" variant="outline-warning" disabled={busy}
                  onClick={() => call({ status: 'pending' }, 'Сэргээлээ — нийтлэгдэнэ')}>
                  <RotateCcw size={14} className="me-1" />Сэргээх
                </Button>
              ) : (
                <Button size="sm" variant="outline-danger" disabled={busy}
                  onClick={() => call({ status: 'rejected' }, 'Татгалзлаа — энэ долоо хоногт пост гарахгүй')}>
                  <X size={14} className="me-1" />Татгалзах
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const WeekDraftsPanel = ({ clubId, showToast }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [preparing, setPreparing] = useState(null);
  const [openWeek, setOpenWeek] = useState(null);
  const timer = useRef(null);

  const load = useCallback(() => {
    getWeekDrafts(clubId)
      .then((d) => { setData(d); setUnavailable(false); })
      .catch(() => setUnavailable(true))
      .finally(() => setLoading(false));
  }, [clubId]);

  useEffect(() => { load(); }, [load]);

  // Бэлдэж буй ноорог байвал 10 сек тутам шинэчилнэ
  useEffect(() => {
    clearTimeout(timer.current);
    if (data?.weeks?.some(w => w.draft?.status === 'generating')) {
      timer.current = setTimeout(load, 10000);
    }
    return () => clearTimeout(timer.current);
  }, [data, load]);

  const prepare = async (weekNum, hasDraft) => {
    if (hasDraft && !window.confirm(`${weekNum}-р долоо хоногийн ноорогийг AI-аар дахин бэлдэх үү? Одоогийн засвар устана.`)) return;
    setPreparing(weekNum);
    try {
      await prepareWeekDraft(clubId, weekNum);
      showToast?.('Бэлдэж эхэллээ — 1 минут орчим болно', 'info');
      setOpenWeek(weekNum);
      load();
    } catch (err) {
      showToast?.(err.response?.data?.detail || 'Бэлдэж эхлүүлэхэд алдаа гарлаа', 'danger');
    } finally {
      setPreparing(null);
    }
  };

  if (unavailable || (!loading && !data?.weeks?.length)) return null;

  return (
    <Card className="shadow-sm mb-3">
      <Card.Header className="bg-white border-bottom">
        <h6 className="mb-0 fw-bold d-flex align-items-center">
          <ClipboardCheck size={16} className="me-2" />
          Ирэх долоо хоногийн постууд
        </h6>
        <div className="small text-muted mt-1">
          AI багшийн танилцуулга постыг урьдчилж хянана. Татгалзаагүй ноорог долоо хоног эхлэхэд
          автоматаар нийтлэгдэнэ.
        </div>
      </Card.Header>
      <Card.Body className="p-0">
        {loading ? (
          <div className="text-center py-3"><Spinner animation="border" size="sm" /></div>
        ) : (
          <ListGroup variant="flush">
            {data.weeks.map((w) => {
              const d = w.draft;
              const isOpen = openWeek === w.week_num;
              const canPrepare = !w.posted_uuid && d?.status !== 'published';
              return (
                <ListGroup.Item key={w.week_num} className="py-2 px-3">
                  <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div className="d-flex align-items-center gap-2 flex-wrap" style={{ minWidth: 0 }}>
                      <span className="small fw-semibold">{w.week_num}-р</span>
                      <span className="small">{w.topic}</span>
                      {w.is_current && <Badge bg="success">Одоо</Badge>}
                      {w.posted_uuid ? (
                        <Badge bg="primary">Нийтлэгдсэн</Badge>
                      ) : d ? (
                        <Badge bg={STATUS_VARIANT[d.status] || 'secondary'}>
                          {d.status === 'generating' && <Spinner animation="border" size="sm" className="me-1" style={{ width: 10, height: 10 }} />}
                          {d.status_label}
                        </Badge>
                      ) : (
                        <Badge bg="light" text="dark">Ноорог алга</Badge>
                      )}
                      {d?.edited && <Badge bg="light" text="dark" className="fw-normal">засварласан</Badge>}
                      {!w.posted_uuid && w.publish_on && !w.is_current && (
                        <span className="small text-muted">· {formatDate(w.publish_on)} нийтлэгдэнэ</span>
                      )}
                    </div>
                    <div className="d-flex gap-1">
                      {w.posted_uuid && (
                        <Link to={`/post/${w.posted_uuid}`} className="btn btn-outline-primary btn-sm py-0 px-2">
                          <ExternalLink size={12} />
                        </Link>
                      )}
                      {d && d.status !== 'generating' && d.content && (
                        <Button size="sm" variant="outline-secondary" className="py-0 px-2"
                          onClick={() => setOpenWeek(isOpen ? null : w.week_num)}>
                          {isOpen ? 'Хаах' : 'Үзэх'}
                        </Button>
                      )}
                      {canPrepare && d?.status !== 'generating' && (
                        <Button size="sm" variant="outline-primary" className="py-0 px-2"
                          disabled={preparing !== null}
                          onClick={() => prepare(w.week_num, !!d)}
                          title={d ? 'AI-аар дахин бэлдэх' : 'AI-аар ноорог бэлдэх'}>
                          {preparing === w.week_num ? <Spinner animation="border" size="sm" /> : <Sparkles size={12} />}
                          <span className="ms-1 small">{d ? 'Дахин' : 'Бэлдэх'}</span>
                        </Button>
                      )}
                    </div>
                  </div>
                  {d?.status === 'failed' && d.error && (
                    <div className="small text-danger mt-1">{d.error}</div>
                  )}
                  {d?.reviewed_by && d.status !== 'published' && (
                    <div className="small text-muted mt-1">{d.reviewed_by} {d.status === 'rejected' ? 'татгалзсан' : 'хянасан'}</div>
                  )}
                  {isOpen && d && d.content && (
                    <DraftEditor clubId={clubId} week={w} onSaved={load} showToast={showToast} />
                  )}
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        )}
      </Card.Body>
    </Card>
  );
};

export default WeekDraftsPanel;
