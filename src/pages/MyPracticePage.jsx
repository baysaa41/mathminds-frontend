// src/pages/MyPracticePage.jsx
// Оролцогчийн бэлтгэлийн үе: ангиллын дасгалын тойргууд, үр дүн, nick нэр (дүрэм 3.6–3.9)

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Container,
  Table,
  Spinner,
  Alert,
  Badge,
  Button,
  Form,
  InputGroup,
  Card,
} from 'react-bootstrap';
import { getMyPractice, setNickname, ROUND_STATE } from '../services/practiceService';
import { fmtDate } from '../services/olympiadService';

function NicknameForm({ initial, onSaved }) {
  const [value, setValue] = useState(initial || '');
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const r = await setNickname(value.trim());
      setMsg({ variant: 'success', text: 'Хадгаллаа.' });
      onSaved(r.nickname);
    } catch (err) {
      setMsg({ variant: 'danger', text: err.response?.data?.error || 'Хадгалахад алдаа гарлаа' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form onSubmit={save}>
      <Form.Label className="small mb-1">
        Эрэмбийн самбарт харагдах nick нэр (бодит нэр тань самбарт гарахгүй)
      </Form.Label>
      <InputGroup size="sm" style={{ maxWidth: 360 }}>
        <Form.Control
          value={value}
          maxLength={24}
          placeholder="жишээ нь integral_10"
          onChange={(e) => setValue(e.target.value)}
        />
        <Button type="submit" disabled={saving || value.trim().length < 3}>
          Хадгалах
        </Button>
      </InputGroup>
      {msg && <div className={`small mt-1 text-${msg.variant}`}>{msg.text}</div>}
    </Form>
  );
}

function MyPracticePage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMyPractice(slug)
      .then(setData)
      .catch(() => setError('Мэдээлэл татахад алдаа гарлаа'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading)
    return (
      <Container className="py-4">
        <Spinner animation="border" size="sm" />
      </Container>
    );
  if (error)
    return (
      <Container className="py-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );

  return (
    <Container className="py-4" style={{ maxWidth: 860 }}>
      <h1 className="h4 mb-1">Бэлтгэлийн үе — {data.olympiad.title}</h1>

      {!data.is_participant ? (
        <Alert variant="info" className="mt-3">
          Дасгалын тойрог зөвхөн хураамжаа төлж бүртгэлээ баталгаажуулсан оролцогчдод нээгдэнэ.{' '}
          <Link to={`/olympiads/${slug}`}>Бүртгүүлэх</Link>
        </Alert>
      ) : (
        <>
          <p className="text-muted small">
            {data.category.name} · нийт оноо: <strong>{data.total_points}</strong> ·{' '}
            <Link to={`/olympiads/${slug}/practice/leaderboard?category=${data.category.id}`}>
              Эрэмбийн самбар
            </Link>
          </p>
          <Alert variant="light" className="small">
            Тойрог бүрт зөвхөн <strong>эхний оролдлого</strong> тооцогдоно. Сорилыг тасралтгүй,
            цагийн хязгаартаа багтааж бодно — түр зогсоосон ч цаг үргэлжилж тоологдоно. Хязгаар
            хэтэрвэл зөвхөн оролцсоны 10 оноо авна.
          </Alert>
          {data.rounds.length === 0 ? (
            <Alert variant="light">Тойрог хараахан товлогдоогүй байна.</Alert>
          ) : (
            <Table size="sm" responsive className="align-middle">
              <thead>
                <tr>
                  <th>Тойрог</th>
                  <th>Хугацаа</th>
                  <th>Төлөв</th>
                  <th className="text-end">Байр</th>
                  <th className="text-end">Оноо</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.rounds.map((r) => {
                  const st = ROUND_STATE[r.state] || ROUND_STATE.scheduled;
                  const res = r.result;
                  return (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.label}</strong> {r.title}
                        <div className="small text-muted">{r.time_limit_minutes} минут</div>
                      </td>
                      <td className="small">
                        {fmtDate(r.opens_at)} — {fmtDate(r.closes_at)}
                      </td>
                      <td>
                        <Badge bg={st.bg}>{st.label}</Badge>
                      </td>
                      <td className="text-end">{res ? (res.rank ?? '—') : ''}</td>
                      <td className="text-end">
                        {res && r.state === 'finalized' ? res.points : ''}
                        {res?.copper_awarded > 0 && (
                          <div className="small text-muted">+{res.copper_awarded} зэс зоос</div>
                        )}
                      </td>
                      <td className="text-end">
                        {r.quiz_uuid && (
                          <Button as={Link} size="sm" to={`/quiz/${r.quiz_uuid}/take`}>
                            Бодох
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </>
      )}

      <Card body className="mt-3">
        <NicknameForm
          initial={data.nickname}
          onSaved={(nickname) => setData((d) => ({ ...d, nickname }))}
        />
      </Card>
    </Container>
  );
}

export default MyPracticePage;
