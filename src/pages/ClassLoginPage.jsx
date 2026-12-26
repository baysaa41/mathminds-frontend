// src/pages/ClassLoginPage.jsx
// Ангийн QR: /k/<код> — ангийн нэрс → өөрийн нэр → имэйл, нууц үгээ НЭГ удаа тохируулах линк авна.
// Тохируулсан сурагчийг энгийн нэвтрэх хуудас руу заана.
// Линк нь /k/enter#<token> (ClassLoginEnterPage) руу очно. Утсанд зориулсан, нэвтрэлт шаардахгүй.

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Card, Container, Form, Spinner } from 'react-bootstrap';
import apiClient from '../api/axiosConfig';

const errorText = (err, fallback) => err.response?.data?.error || fallback;
const NETWORK_ERROR = 'Холболт амжилтгүй. Интернэтээ шалгаад дахин оролдоно уу.';

function StudentStep({ code, student, onBack }) {
  const [info, setInfo] = useState(null);
  const [useOther, setUseOther] = useState(false);
  const [form, setForm] = useState({ email: '', last_name: '' });
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .post(`/users/api/class-login/${code}/student/`, { student: student.id })
      .then(({ data }) => setInfo(data))
      .catch((err) => setError(errorText(err, NETWORK_ERROR)));
  }, [code, student.id]);

  const isNew = info?.state === 'new';
  const typing = isNew && (useOther || !info.email_hint);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const body = { student: student.id, ...form, email: typing ? form.email.trim() : '' };
      const { data } = await apiClient.post(`/users/api/class-login/${code}/send/`, body);
      setSentTo(data.sent_to);
    } catch (err) {
      setError(errorText(err, NETWORK_ERROR));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <h1 className="h4 mb-3">{student.name}</h1>
      {!info && !error && <div className="text-center py-4"><Spinner animation="border" /></div>}
      {error && <Alert variant="danger">{error}</Alert>}

      {sentTo && (
        <Alert variant="success">
          <div className="fw-bold mb-1">Линк илгээлээ</div>
          <div className="mb-2" style={{ overflowWrap: 'anywhere' }}>{sentTo}</div>
          Имэйлээ нээж, MathMinds-аас ирсэн линкийг дарна уу. Ирээгүй бол «Спам» хавтсаа шалгаарай.
        </Alert>
      )}

      {info?.state === 'no_email' && (
        <p>Энэ бүртгэлд имэйл байхгүй байна. Нэвтрэх нэр, нууц үгээрээ нэвтрэх, эсвэл багшдаа хэлнэ үү.</p>
      )}

      {info?.state === 'active' && (
        <>
          <p>
            Чи бүртгэлээ тохируулчихсан байна. <strong style={{ overflowWrap: 'anywhere' }}>{info.email_hint}</strong> имэйл,
            нууц үгээрээ нэвтэрнэ үү. QR код дахин хэрэггүй.
          </p>
          <Link to="/login" className="btn btn-primary btn-lg w-100">Нэвтрэх</Link>
          <Link to="/password-reset" className="btn btn-outline-primary w-100 mt-3">Нууц үгээ мартсан</Link>
          <p className="small text-muted mt-3 mb-0">Энэ имэйлээ нээж чадахгүй бол багшдаа хэлээрэй.</p>
        </>
      )}

      {isNew && !sentTo && (
        <Form onSubmit={submit}>
          <p>Имэйл, нууц үгээ нэг удаа тохируулна. Дараа нь QR-гүйгээр нэвтэрнэ.</p>
          {!typing && (
            <p>
              Бүртгэлээ дуусгах линкийг <strong style={{ overflowWrap: 'anywhere' }}>{info.email_hint}</strong> хаяг
              руу илгээнэ. Энэ хаягаа ашигладаггүй бол өөр имэйл бичээрэй.
            </p>
          )}
          {typing && (
            <Form.Group className="mb-3" controlId="class-email">
              <Form.Label>Өөрийн имэйл хаяг</Form.Label>
              <Form.Control
                type="email" inputMode="email" autoComplete="email" autoCapitalize="none" size="lg" required
                value={form.email} onChange={set('email')} placeholder="ner@gmail.com"
              />
              <Form.Text>Цаашид энэ имэйлээрээ нэвтэрнэ. Нээж чаддаг хаягаа бичээрэй.</Form.Text>
            </Form.Group>
          )}
          {info.needs_last_name && (
            <Form.Group className="mb-3" controlId="class-last-name">
              <Form.Label>Овог</Form.Label>
              <Form.Control size="lg" required maxLength={100} value={form.last_name} onChange={set('last_name')} />
            </Form.Group>
          )}
          <Button type="submit" size="lg" className="w-100" disabled={sending}>
            {sending ? <Spinner size="sm" animation="border" /> : 'Линк авах'}
          </Button>
          {info.email_hint && (
            <Button variant="link" className="w-100 mt-2" onClick={() => setUseOther((v) => !v)}>
              {useOther ? 'Бүртгэлтэй имэйлээ ашиглах' : 'Өөр имэйл бичих'}
            </Button>
          )}
        </Form>
      )}

      {info && info.state !== 'active' && !sentTo && (
        <Link to="/login" className="btn btn-outline-primary w-100 mt-3">
          Би нэвтрэх нэр, нууц үгээ санаж байна
        </Link>
      )}

      <Button variant="outline-secondary" className="w-100 mt-3" onClick={onBack}>
        {sentTo ? 'Нэрсийн жагсаалт руу буцах' : 'Энэ би биш, буцах'}
      </Button>
    </>
  );
}

export default function ClassLoginPage() {
  const { code } = useParams();
  const [group, setGroup] = useState(null);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get(`/users/api/class-login/${code}/`)
      .then(({ data }) => setGroup(data))
      .catch((err) => setError(errorText(err, NETWORK_ERROR)));
  }, [code]);

  const pick = (s) => { setStudent(s); window.scrollTo(0, 0); };

  return (
    <Container className="py-4" style={{ maxWidth: 520 }}>
      <Card>
        <Card.Body className="p-3 p-sm-4">
          <div className="text-muted small mb-2">MathMinds{group ? ` · ${group.name}` : ''}</div>
          {error && <Alert variant="danger" className="mb-0">{error}</Alert>}
          {!group && !error && <div className="text-center py-4"><Spinner animation="border" /></div>}
          {group && !student && (
            <>
              <h1 className="h4 mb-2">Өөрийн нэр дээрээ дарна уу</h1>
              <div className="d-flex flex-wrap gap-3 small mb-3">
                <span><span className="text-success" aria-hidden="true">●</span> Тохируулсан</span>
                <span><span className="text-primary" aria-hidden="true">○</span> Тохируулаагүй</span>
              </div>
              <div className="d-grid gap-2">
                {group.students.map((s) => (
                  <Button
                    key={s.id} variant={s.active ? 'success' : 'outline-primary'} size="lg"
                    className="d-flex justify-content-between align-items-center text-start" onClick={() => pick(s)}
                  >
                    {s.name}
                    {/* Өнгө ялгадаггүй хүнд, дэлгэц уншигчид мөн ойлгомжтой байлгана */}
                    {s.active && <span aria-label="тохируулсан">✓</span>}
                  </Button>
                ))}
              </div>
              <p className="small text-muted mt-3 mb-0">Нэр чинь байхгүй бол багшдаа хэлээрэй.</p>
            </>
          )}
          {student && <StudentStep key={student.id} code={code} student={student} onBack={() => setStudent(null)} />}
        </Card.Body>
      </Card>
    </Container>
  );
}
