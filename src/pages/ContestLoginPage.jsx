// contest.mathminds.club-д нэвтрүүлэх: нэг удаагийн код (2 мин) үүсгээд буцаана. Буцах хаягийг зөвхөн contest домэйнээр хязгаарлана.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Container, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axiosConfig';
import { setPostLoginRedirect } from '../utils/postLoginRedirect';

const ALLOWED = ['https://contest.mathminds.club', 'http://localhost:5180'];

function safeReturn(raw) {
  try {
    const u = new URL(raw || '');
    return ALLOWED.includes(u.origin) ? `${u.origin}/sso` : null;
  } catch {
    return null;
  }
}

export default function ContestLoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const params = new URLSearchParams(window.location.search);
  const target = safeReturn(params.get('return')) || `${ALLOWED[0]}/sso`;

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setPostLoginRedirect(`/contest-login?${params.toString()}`);
      navigate('/login');
      return;
    }
    apiClient.post('/api/contest/sso/issue/')
      .then(({ data }) => { window.location.replace(`${target}?code=${encodeURIComponent(data.code)}`); })
      .catch(() => setError('Нэвтрэх код үүсгэж чадсангүй. Дахин оролдоно уу.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  return (
    <Container className="py-5 text-center">
      {error ? <Alert variant="danger">{error}</Alert> : <><Spinner animation="border" /> <p className="mt-3">Сорилын сайт руу шилжиж байна…</p></>}
    </Container>
  );
}
