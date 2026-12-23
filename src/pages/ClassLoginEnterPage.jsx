// src/pages/ClassLoginEnterPage.jsx
// Ангийн QR-аас имэйлээр авсан линк: /k/enter#<token>. Token нь fragment-д тул URL-аар сервер рүү очихгүй.
// Имэйлийн шалгагч линкийг урьдчилан нээж нэг удаагийн token-ийг дуусгахаас сэргийлж товч дарж байж нэвтэрнэ.

import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Container, Form, Spinner } from 'react-bootstrap';
import apiClient from '../api/axiosConfig';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';

export default function ClassLoginEnterPage() {
  const token = useLocation().hash.replace(/^#/, '');
  const navigate = useNavigate();
  const { login } = useAuth();
  const [info, setInfo] = useState(null);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInfo(null);
    setError('');
    apiClient
      .post('/users/api/class-login/verify/', { token })
      .then(({ data }) => setInfo(data))
      .catch((err) => setError(err.response?.data?.error || 'Холболт амжилтгүй. Хуудсаа дахин ачаална уу.'));
  }, [token]);

  const isNew = info?.kind === 'register';

  const submit = async (e) => {
    e.preventDefault();
    if (isNew && password.length < 8) {
      setError('Нууц үг дор хаяж 8 тэмдэгттэй байна.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { data } = await apiClient.post('/users/api/class-login/enter/', isNew ? { token, password } : { token });
      login(data.user, data.token); // view-as горимыг дуусгаад React state-г шинэчилнэ
      authService.storeSession(data); // refresh token-ийг хадгална
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Холболт амжилтгүй. Дахин оролдоно уу.');
      setBusy(false);
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: 520 }}>
      <Card>
        <Card.Body className="p-3 p-sm-4">
          <div className="text-muted small mb-2">MathMinds</div>
          {error && <Alert variant="danger">{error}</Alert>}
          {!info && !error && <div className="text-center py-4"><Spinner animation="border" /></div>}
          {!info && error && <Link to="/login">Нэвтрэх хуудас руу</Link>}
          {info && (
            <Form onSubmit={submit}>
              <h1 className="h4 mb-3">Сайн уу, {info.first_name}!</h1>
              {isNew && (
                <>
                  <p>
                    Нууц үгээ зохиогоод бүртгэлээ дуусгана уу. Цаашид доорх имэйл, нууц үгээрээ нэвтэрнэ.
                  </p>
                  <Form.Group className="mb-3" controlId="enter-email">
                    <Form.Label>Имэйл</Form.Label>
                    <Form.Control type="email" autoComplete="username" size="lg" readOnly value={info.email} />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="enter-password">
                    <Form.Label>Шинэ нууц үг (8-аас дээш тэмдэгт)</Form.Label>
                    <Form.Control
                      type={show ? 'text' : 'password'} autoComplete="new-password" size="lg" required
                      value={password} onChange={(e) => setPassword(e.target.value)}
                    />
                    <Form.Check
                      id="enter-show" className="mt-2" label="Нууц үгийг харуулах"
                      checked={show} onChange={(e) => setShow(e.target.checked)}
                    />
                  </Form.Group>
                </>
              )}
              <Button type="submit" size="lg" className="w-100" disabled={busy}>
                {busy ? <Spinner size="sm" animation="border" /> : isNew ? 'Бүртгэлээ дуусгах' : 'Нэвтрэх'}
              </Button>
            </Form>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
