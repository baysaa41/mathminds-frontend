// src/components/olympiad/MyResultTabs.jsx
// «Миний бүртгэл» хуудасны tab-ууд: оноо, дүнгийн хуудас, материал, бодолт хамгаалах

import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import ResultsTable from './ResultsTable';
import { SheetPost, SheetViewer } from './SheetPosts';
import {
  apiErrorText, createDefenseRequest, createSheetMoveRequest, DEFENSE_STATUS, fmtDate, fmtScore, getMeDefenseRequests,
  getMeMaterials, getMeResults, getMeScores, requestHallDefense, timeUntil, withdrawDefenseRequest, withdrawHallDefense,
  withdrawSheetMoveRequest,
} from '../../services/olympiadService';

const Loading = () => <div className="py-4 text-center"><Spinner animation="border" size="sm" /></div>;

const NotPublished = () => (
  <Alert variant="light" className="border">
    <div className="fw-semibold mb-1">Дүн нийтлэгдээгүй байна</div>
    <div className="small">Дүн нийтлэгдсэний дараа энд харагдана.</div>
  </Alert>
);

// Дүнгийн 3 үе шат: засалт → бодлого хамгаалалт (зөвхөн өөрийн оноо) → дүн нийтлэсэн (бүтэн жагсаалт)
const PHASES = [
  { key: 'GRADING', title: 'Засалт', hint: 'Бодолтыг засаж байна. Оноо хараахан харагдахгүй.' },
  { key: 'DEFENSE', title: 'Бодлого хамгаалалт', hint: 'Та зөвхөн өөрийн оноог харж, санал зөрвөл хамгаалах хүсэлт гаргана.' },
  { key: 'FINAL', title: 'Дүн нийтлэсэн', hint: 'Эцсийн дүн, байр, бүтэн жагсаалт харагдана.' },
];

export function ResultsPhaseSteps({ olympiad }) {
  const phase = olympiad?.results_phase;
  if (!phase || new Date(olympiad.exam_start) > new Date()) return null;  // шалгалт болоогүй бол харуулахгүй
  const cur = PHASES.findIndex((p) => p.key === phase);
  return (
    <Card body className="mb-3">
      <div className="d-flex flex-wrap gap-2 align-items-center">
        {PHASES.map((p, i) => (
          <React.Fragment key={p.key}>
            {i > 0 && <span className="text-muted">→</span>}
            <Badge bg={i === cur ? 'primary' : i < cur ? 'success' : 'light'} text={i > cur ? 'dark' : undefined}
                   className={`fw-normal px-2 py-1 ${i > cur ? 'border' : ''}`}>
              {i < cur ? '✓ ' : ''}{i + 1}. {p.title}
            </Badge>
          </React.Fragment>
        ))}
      </div>
      <div className="small text-muted mt-2">
        {PHASES[cur].hint}
        {phase === 'DEFENSE' && olympiad.defense_open && olympiad.defense_deadline
          && ` Хүсэлт ${fmtDate(olympiad.defense_deadline)} хүртэл.`}
        {phase === 'DEFENSE' && !olympiad.defense_open
          && ' Онлайн хамгаалах хүсэлт хүлээн авах хугацаа дууссан. Эцсийн дүн нийтлэгдэхийг хүлээнэ үү.'}
      </div>
    </Card>
  );
}

// Tab нээгдэх үед л ачаална (active=false үед хүсэлт явуулахгүй)
function useTabData(active, fetcher) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    setError(null);
    return fetcher().then(setData).catch((e) => setError(apiErrorText(e.response?.data, 'Ачаалахад алдаа гарлаа')));
  }, [fetcher]);
  useEffect(() => { if (active && data === null) load(); }, [active, data, load]);
  return { data, error, reload: load };
}

export function MyScoresTab({ registrationId, active, onDefend }) {
  const fetcher = useCallback(() => getMeScores(registrationId), [registrationId]);
  const { data, error } = useTabData(active, fetcher);
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!data) return <Loading />;
  if (!data.published) return <NotPublished />;
  if (!data.problems) return <Alert variant="light" className="border">Баталгаажсан бүртгэлд л оноо харагдана.</Alert>;
  return (
    <>
      <Row className="g-3 mb-3">
        <Col xs={6} md={3}>
          <Card body className="text-center">
            <div className="small text-muted">Нийт оноо</div>
            <div className="fs-3 fw-semibold">{fmtScore(data.total)}<span className="fs-6 text-muted"> / {data.max_total}</span></div>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card body className="text-center">
            <div className="small text-muted">Ангилал доторх байр</div>
            {data.ranking_published === false ? (
              <div className="small text-muted mt-2">Бодлого хамгаалалт дууссаны дараа</div>
            ) : (
              <div className="fs-3 fw-semibold">
                {data.rank ?? '–'}{data.rank_of ? <span className="fs-6 text-muted"> / {data.rank_of}</span> : null}
              </div>
            )}
          </Card>
        </Col>
      </Row>
      <Card className="mb-3">
        <Table size="sm" className="mb-0 align-middle">
          <thead><tr><th>Бодлого</th><th className="text-center">Оноо</th><th /></tr></thead>
          <tbody>
            {data.problems.map((p) => (
              <tr key={p.problem_no}>
                <td>Бодлого №{p.problem_no}</td>
                <td className="text-center">{fmtScore(p.score)} <span className="text-muted small">/ {p.max_score}</span></td>
                <td className="text-end">
                  {data.defense_open && p.score !== null && (
                    <Button size="sm" variant="link" className="py-0" onClick={() => onDefend(p.problem_no)}>Хамгаалах</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      {data.defense_open && (
        <div className="small text-muted">
          Бодолт хамгаалах хүсэлт {fmtDate(data.defense_deadline)} хүртэл ({timeUntil(data.defense_deadline)} үлдсэн) гаргана.
        </div>
      )}
    </>
  );
}

export function MyResultsTab({ registrationId, active }) {
  const fetcher = useCallback(() => getMeResults(registrationId), [registrationId]);
  const { data, error } = useTabData(active, fetcher);
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!data) return <Loading />;
  if (!data.published) {
    if (data.scores_published) {
      return (
        <Alert variant="light" className="border">
          <div className="fw-semibold mb-1">Бодлого хамгаалалт явагдаж байна</div>
          <div className="small">Дүнгийн бүтэн жагсаалт бодлого хамгаалалт дууссаны дараа нийтлэгдэнэ. Одоогоор «Миний оноо» хэсэгт
            зөвхөн өөрийн оноогоо харна.</div>
        </Alert>
      );
    }
    return <NotPublished />;
  }
  return <ResultsTable categories={data.categories} problemCount={data.problem_count} highlightId={data.registration_id} />;
}

// Ноорог: таны хуудас гэдэг нь тодорхой ч аль бодлогынх нь тодорхойгүй — бодлогоо сонгож шилжүүлэх хүсэлт өгнө, админ батална
function DraftSheets({ data, registrationId, readOnly }) {
  const [choice, setChoice] = useState({});   // imageId → сонгосон бодлого
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [local, setLocal] = useState({});     // imageId → шинэчлэгдсэн хүсэлт (илгээсний дараа)
  const drafts = data.drafts || [];
  if (!drafts.length) return null;
  const problems = Array.from({ length: data.problem_count || 5 }, (_, i) => i + 1);
  const reqOf = (d) => (d.id in local ? local[d.id] : d.request);
  const submit = async (d) => {
    setBusy(d.id); setError(null);
    try {
      const r = await createSheetMoveRequest(registrationId, { image: d.id, problem_no: Number(choice[d.id]), note: '' });
      setLocal((l) => ({ ...l, [d.id]: { id: r.id, status: r.status, to_problem: r.to_problem, admin_note: '' } }));
    } catch (e) { setError(e?.response?.data?.error || 'Хүсэлт илгээхэд алдаа гарлаа.'); } finally { setBusy(null); }
  };
  const cancel = async (d, req) => {
    setBusy(d.id); setError(null);
    try { await withdrawSheetMoveRequest(req.id); setLocal((l) => ({ ...l, [d.id]: null })); }
    catch (e) { setError(e?.response?.data?.error || 'Цуцлахад алдаа гарлаа.'); } finally { setBusy(null); }
  };
  return (
    <Card className="mb-3 border-warning">
      <Card.Header>📝 Бодлого нь тодорхойгүй хуудас ({drafts.length})</Card.Header>
      <Card.Body>
        <div className="small text-muted mb-2">
          Эдгээр хуудас таных гэдэг нь тодорхой, харин аль бодлогын хуудас нь автоматаар танигдсангүй. Аль бодлогынх болохыг сонгож
          шилжүүлэх хүсэлт өгнө үү — админ баталсны дараа тухайн бодлогын хуудас болно.
        </div>
        {error && <Alert variant="danger" className="py-1 small">{error}</Alert>}
        <Row className="g-3">
          {drafts.map((d) => {
            const req = reqOf(d);
            return (
              <Col key={d.id} xs={12} md={6} lg={4}>
                <div className="border rounded p-2 h-100">
                  <a href={d.url} target="_blank" rel="noreferrer">
                    <img src={d.url} alt="Ноорог хуудас" loading="lazy" className="img-fluid border rounded mb-2"
                         style={{ width: '100%', maxHeight: 260, objectFit: 'cover', objectPosition: 'top' }} />
                  </a>
                  {req?.status === 'PENDING' ? (
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <Badge bg="info">Хүсэлт: Бодлого {req.to_problem} — хүлээгдэж буй</Badge>
                      {!readOnly && <Button size="sm" variant="link" className="py-0" disabled={busy === d.id} onClick={() => cancel(d, req)}>Цуцлах</Button>}
                    </div>
                  ) : (
                    <>
                      {req?.status === 'REJECTED' && (
                        <Alert variant="secondary" className="py-1 px-2 small mb-2">
                          Өмнөх хүсэлт (Бодлого {req.to_problem}) татгалзагдсан{req.admin_note ? `: ${req.admin_note}` : ''}.
                        </Alert>
                      )}
                      {!readOnly && (
                        <div className="d-flex gap-2">
                          <Form.Select size="sm" value={choice[d.id] || ''} aria-label="Бодлого"
                                       onChange={(e) => setChoice((c) => ({ ...c, [d.id]: e.target.value }))}>
                            <option value="">— Бодлого —</option>
                            {problems.map((p) => <option key={p} value={p}>Бодлого {p}</option>)}
                          </Form.Select>
                          <Button size="sm" disabled={!choice[d.id] || busy === d.id} onClick={() => submit(d)}>Хүсэлт</Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </Col>
            );
          })}
        </Row>
      </Card.Body>
    </Card>
  );
}

export function MyMaterialsTab({ registrationId, active, readOnly = false }) {
  const fetcher = useCallback(() => getMeMaterials(registrationId), [registrationId]);
  const { data, error } = useTabData(active, fetcher);
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!data) return <Loading />;
  return (
    <>
      <Card className="mb-3">
        <Card.Header>Олимпиадын материал</Card.Header>
        {data.materials.length === 0 ? (
          <Card.Body className="text-muted small">Одоогоор материал нийтлэгдээгүй байна.</Card.Body>
        ) : (
          <Table size="sm" className="mb-0">
            <tbody>
              {data.materials.map((m) => (
                <tr key={m.id}>
                  <td style={{ width: 110 }}><Badge bg="secondary">{m.kind_label}</Badge></td>
                  <td>
                    <a href={m.file_url || m.url} target="_blank" rel="noreferrer">{m.title}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      <DraftSheets data={data} registrationId={registrationId} readOnly={readOnly} />
      <h6 className="mt-2">Миний бодолтын хуудас (скан)</h6>
      <div className="small mb-2"><Link to="/olympiads/sheet-guide">Бодолтын хуудас бөглөх заавар</Link> — хуудасны дугаарыг хэрхэн зөв будах вэ</div>
      {data.sheets.length === 0 ? (
        <div className="text-muted small">Скан хийгдсэн хуудас алга.</div>
      ) : (
        <SheetViewer depsKey={data.sheets.flatMap((sh) => sh.images).join('|')}>
          {data.sheets.map((sh) => (
            <div key={sh.problem_no}>
              <SheetPost title={`Бодлого ${sh.problem_no}`} images={sh.images} pages={sh.pages} />
              {(sh.notes || []).map((n) => (
                <Alert key={n} variant="warning" className="py-1 px-2 small mb-2">⚠ Бодлого {sh.problem_no}: {n}</Alert>
              ))}
            </div>
          ))}
        </SheetViewer>
      )}
    </>
  );
}

// Танхимын хамгаалалтын хүсэлт: онлайн хүсэлт шийдэгдсэн, хүссэн оноогоо аваагүй бодлогоор
function HallDefenseBox({ req, open, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ teacher: req.hall_teacher || '', note: req.hall_note || '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const requested = Boolean(req.hall_requested_at);
  if (!requested && !(open && req.hall_eligible)) return null;

  const run = async (fn) => {
    setBusy(true); setErr(null);
    try { await fn(); setEditing(false); await onChanged(); }
    catch (e) { setErr(apiErrorText(e.response?.data, 'Алдаа гарлаа')); }
    finally { setBusy(false); }
  };
  const submit = (e) => { e.preventDefault(); run(() => requestHallDefense(req.id, form)); };

  if (requested && !editing) {
    return (
      <Alert variant="info" className="mt-2 mb-0 py-2 small">
        <div className="fw-semibold">Танхимаар хамгаалах хүсэлт гаргасан ({fmtDate(req.hall_requested_at)})</div>
        <div>Хамгаалах: {req.hall_teacher}</div>
        {req.hall_note && <div style={{ whiteSpace: 'pre-wrap' }}>{req.hall_note}</div>}
        {err && <div className="text-danger">{err}</div>}
        {open && (
          <div className="d-flex gap-2 mt-1">
            <Button size="sm" variant="outline-primary" disabled={busy} onClick={() => setEditing(true)}>Засах</Button>
            <Button size="sm" variant="outline-secondary" disabled={busy}
                    onClick={() => run(() => withdrawHallDefense(req.id))}>Цуцлах</Button>
          </div>
        )}
      </Alert>
    );
  }
  if (!editing) {
    return (
      <Button size="sm" variant="outline-primary" className="mt-2" onClick={() => setEditing(true)}>
        Танхимаар хамгаалах хүсэлт гаргах
      </Button>
    );
  }
  return (
    <Form onSubmit={submit} className="mt-2 p-2 border rounded bg-light">
      <Form.Group className="mb-2">
        <Form.Label className="small mb-1">Хамгаалах багшийн овог нэр, сургууль</Form.Label>
        <Form.Control size="sm" required maxLength={150} value={form.teacher} placeholder="Жишээ нь: Бат Дорж, 1-р сургууль"
                      onChange={(e) => setForm({ ...form, teacher: e.target.value })} />
        <Form.Text className="small">
          Сурагчийг зөвхөн түүний харьяа сургуулийн багш төлөөлнө, сургалтын төвийн багш оролцох боломжгүй. Багш
          бодолттой бүрэн танилцаж, хамгаалах үндэслэлээ засагч нарт тайлбарлах чадвартай байх ёстой.
        </Form.Text>
      </Form.Group>
      <Form.Group className="mb-2">
        <Form.Label className="small mb-1">Нэмэлт тайлбар (заавал биш)</Form.Label>
        <Form.Control as="textarea" rows={2} size="sm" value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })} />
      </Form.Group>
      {err && <Alert variant="danger" className="py-1 small">{err}</Alert>}
      <div className="d-flex gap-2">
        <Button size="sm" type="submit" disabled={busy}>{busy ? <Spinner size="sm" animation="border" /> : 'Илгээх'}</Button>
        <Button size="sm" variant="link" disabled={busy} onClick={() => setEditing(false)}>Болих</Button>
      </div>
    </Form>
  );
}

export function MyDefenseTab({ registrationId, active, problemCount, initialProblem }) {
  const fetcher = useCallback(() => getMeDefenseRequests(registrationId), [registrationId]);
  const { data, error, reload } = useTabData(active, fetcher);
  const [form, setForm] = useState({ problem_no: '', reason: '', requested_score: '', images: [] });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);

  // Онооны tab-аас «Хамгаалах» дарж ирэхэд бодлогыг сонгоно
  useEffect(() => {
    if (initialProblem) setForm((f) => ({ ...f, problem_no: String(initialProblem) }));
  }, [initialProblem]);

  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!data) return <Loading />;
  if (!data.published) return <NotPublished />;

  const taken = new Set(data.requests.filter((r) => r.status !== 'WITHDRAWN').map((r) => r.problem_no));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await createDefenseRequest(registrationId, { ...form, problem_no: Number(form.problem_no) });
      setForm({ problem_no: '', reason: '', requested_score: '', images: [] });
      e.target.reset();
      await reload();
    } catch (err) {
      setFormError(apiErrorText(err.response?.data, 'Илгээхэд алдаа гарлаа'));
    } finally {
      setBusy(false);
    }
  };
  const withdraw = async (id) => {
    try {
      await withdrawDefenseRequest(id);
      await reload();
    } catch (err) {
      setFormError(apiErrorText(err.response?.data, 'Цуцлахад алдаа гарлаа'));
    }
  };

  return (
    <>
      {data.defense_open ? (
        <Card className="mb-3">
          <Card.Header className="d-flex justify-content-between flex-wrap gap-1">
            <span>Шинэ хүсэлт</span>
            <span className="small text-muted">
              {fmtDate(data.defense_deadline)} хүртэл · {timeUntil(data.defense_deadline)} үлдсэн
            </span>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={submit}>
              <Form.Group className="mb-2">
                <Form.Label className="small">Бодлого</Form.Label>
                <Form.Select value={form.problem_no} required style={{ maxWidth: 240 }}
                             onChange={(e) => setForm({ ...form, problem_no: e.target.value })}>
                  <option value="">— Сонгох —</option>
                  {Array.from({ length: problemCount }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n} disabled={taken.has(n)}>
                      Бодлого №{n}{taken.has(n) ? ' (хүсэлт гаргасан)' : ''}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small">Тайлбар — аль алхамд оноо дутуу тавигдсан гэж үзэж байна вэ?</Form.Label>
                <Form.Control as="textarea" rows={4} required value={form.reason}
                              onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small">Хүсэх оноо — энэ бодлогод нийт хэдэн оноо авах ёстой гэж үзэж байна вэ?</Form.Label>
                <Form.Control inputMode="decimal" required style={{ maxWidth: 120 }} value={form.requested_score}
                              onChange={(e) => setForm({ ...form, requested_score: e.target.value })} />
                <Form.Text className="small">Хүсэлтээр энэ оноондоо хүрээгүй тохиолдолд танхимын хамгаалалтад хүсэлт гаргаж болно.</Form.Text>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small">Зураг (заавал биш, {data.max_attachments} хүртэл)</Form.Label>
                <Form.Control type="file" accept="image/*" multiple
                              onChange={(e) => setForm({ ...form, images: [...e.target.files].slice(0, data.max_attachments) })} />
              </Form.Group>
              {formError && <Alert variant="danger" className="py-2 small">{formError}</Alert>}
              <Button type="submit" disabled={busy}>{busy ? <Spinner size="sm" animation="border" /> : 'Хүсэлт илгээх'}</Button>
            </Form>
          </Card.Body>
        </Card>
      ) : (
        <Alert variant="light" className="border small">
          Бодолт хамгаалах хугацаа {data.defense_deadline ? `${fmtDate(data.defense_deadline)}-нд дууссан` : 'дууссан'}.
        </Alert>
      )}

      {(data.hall_requests_open || data.hall_defense_at) && (
        <Alert variant="light" className="border small">
          <div className="fw-semibold">Танхимын бодолт хамгаалалт</div>
          {data.hall_defense_at
            ? <div>{fmtDate(data.hall_defense_at)}{data.hall_defense_venue ? `, ${data.hall_defense_venue}` : ''}</div>
            : <div>Цаг, байрыг дараа мэдэгдэнэ.</div>}
          {data.hall_requests_open ? (
            <div>
              Онлайн хүсэлтээрээ хүссэн оноогоо аваагүй бол тухайн бодлогын хүсэлтийн доороос танхимаар хамгаалах
              хүсэлт гаргана. Хүсэлт {fmtDate(data.hall_request_deadline)} хүртэл авна.
            </div>
          ) : data.hall_request_deadline && <div>Танхимын хүсэлт авах хугацаа дууссан.</div>}
        </Alert>
      )}

      <h6>Миний хүсэлтүүд</h6>
      {data.requests.length === 0 ? (
        <div className="text-muted small">Хүсэлт гаргаагүй байна.</div>
      ) : data.requests.map((r) => (
        <Card key={r.id} className="mb-2">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <strong>Бодлого №{r.problem_no}</strong>{' '}
                <Badge bg={DEFENSE_STATUS[r.status][0]}>{r.status_label}</Badge>
                <div className="small text-muted">{fmtDate(r.created_at)}</div>
              </div>
              <div className="small">
                Оноо: {fmtScore(r.score_before)}
                {r.status === 'ACCEPTED' && <> → <strong>{fmtScore(r.score_after)}</strong></>}
                {r.requested_score != null && <div className="text-muted">Хүссэн: {fmtScore(r.requested_score)}</div>}
              </div>
            </div>
            <div className="mt-2 small" style={{ whiteSpace: 'pre-wrap' }}>{r.reason}</div>
            {r.attachments.length > 0 && (
              <div className="d-flex gap-2 mt-2">
                {r.attachments.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    <img src={url} alt="" className="border" style={{ height: 64 }} />
                  </a>
                ))}
              </div>
            )}
            {r.response && (
              <Alert variant={r.status === 'ACCEPTED' ? 'success' : 'secondary'} className="mt-2 mb-0 py-2 small">
                <div className="fw-semibold">Хариу</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{r.response}</div>
              </Alert>
            )}
            {r.status === 'SUBMITTED' && (
              <Button size="sm" variant="outline-secondary" className="mt-2" onClick={() => withdraw(r.id)}>Цуцлах</Button>
            )}
            <HallDefenseBox req={r} open={data.hall_requests_open} onChanged={reload} />
          </Card.Body>
        </Card>
      ))}
    </>
  );
}
