// src/pages/OlympiadsPage.jsx
// Олимпиадын жагсаалт

import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Container, Card, Badge, Spinner, Alert, Button, Nav, Pagination } from 'react-bootstrap';
import { getOlympiadsTab, fmtRange, registrationCountdown } from '../services/olympiadService';
import { useAuth } from '../context/AuthContext';

function OlympiadsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'past' ? 'past' : 'active';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const items = data?.results || [];

  useEffect(() => {
    setLoading(true);
    setError(null);
    getOlympiadsTab(tab, page)
      .then(setData)
      .catch(() => setError('Олимпиадын жагсаалт татахад алдаа гарлаа'))
      .finally(() => setLoading(false));
  }, [tab, page]);

  const go = (t, p = 1) => {
    const next = {};
    if (t === 'past') next.tab = 'past';
    if (p > 1) next.page = String(p);
    setParams(next);
    window.scrollTo(0, 0);
  };
  const count = (t) => (data?.counts ? ` (${data.counts[t]})` : '');
  const pages = data?.num_pages || 1;
  // Хуудасны дугаарууд: эхний, сүүлийн, одоогийнхоос ±2, завсарт «…»
  const pageNums = [];
  for (let p = 1; p <= pages; p += 1) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 2) pageNums.push(p);
    else if (pageNums[pageNums.length - 1] !== '…') pageNums.push('…');
  }

  return (
    <Container fluid className="py-4 px-md-4" style={{ maxWidth: 1400 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Олимпиад</h3>
        {user && (
          <div className="d-flex gap-2">
            <Link to="/my-olympiads" className="btn btn-outline-primary btn-sm">Миний олимпиадууд</Link>
            <Link to="/my-students" className="btn btn-outline-primary btn-sm">Миний сурагчид</Link>
          </div>
        )}
      </div>
      <Nav variant="tabs" activeKey={tab} className="mb-3" onSelect={(k) => k !== tab && go(k)}>
        <Nav.Item><Nav.Link eventKey="active">Идэвхтэй{count('active')}</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="past">Дууссан{count('past')}</Nav.Link></Nav.Item>
      </Nav>
      {loading && <div className="py-5 text-center"><Spinner animation="border" /></div>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!loading && !error && items.length === 0 && (
        <Alert variant="info">{tab === 'active' ? 'Одоогоор зарлагдсан олимпиад байхгүй.' : 'Дууссан олимпиад байхгүй.'}</Alert>
      )}
      {!loading && items.map((o) => (
        <Card key={o.id} className="mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <Card.Title as="h5">
                  <Link to={`/olympiads/${o.slug}`} className="text-decoration-none">{o.title}</Link>
                </Card.Title>
                <div className="text-muted small">
                  Олимпиад: {fmtRange(o.exam_start, o.exam_end)}{o.venue ? ` · ${o.venue}` : ''}
                </div>
                <div className="text-muted small">
                  Бүртгэл: {fmtRange(o.registration_start, o.registration_end)}
                </div>
              </div>
              <div className="text-end">
                {!o.is_published && <Badge bg="secondary" className="me-1">Нийтлэгдээгүй</Badge>}
                {tab === 'past' ? (
                  o.is_published && <Badge bg="secondary">Дууссан</Badge>
                ) : (() => {  // Бүртгэл дуусахад / эхлэхэд үлдсэн хугацаа
                  const c = registrationCountdown(o.registration_start, o.registration_end);
                  return <Badge bg={c.variant}>{c.text}</Badge>;
                })()}
                <div className="small mt-1">
                  {Number(o.fee) > 0 ? `${Number(o.fee).toLocaleString()}₮` : 'Үнэгүй'}
                </div>
              </div>
            </div>
            {o.categories?.length > 0 && (
              <div className="mt-2 d-flex flex-wrap gap-1 align-items-center">
                <span className="small text-muted me-1">Ангилал:</span>
                {o.categories.map((c) => (
                  <Badge key={c.id} bg="light" text="dark" className="border fw-normal">
                    {c.name}{c.grade_from !== null && c.name !== (c.grade_from === c.grade_to ? `${c.grade_from}-р анги` : `${c.grade_from}–${c.grade_to}-р анги`)
                      ? ` (${c.grade_from}–${c.grade_to}-р анги)` : ''}
                  </Badge>
                ))}
              </div>
            )}
            {o.description && (
              <div className="mt-2 small" style={{ whiteSpace: 'pre-wrap' }}>{o.description}</div>
            )}
            <div className="mt-3 d-flex gap-2">
              <Button as={Link} to={`/olympiads/${o.slug}`} size="sm" variant="primary">{tab === 'past' ? 'Дэлгэрэнгүй' : 'Дэлгэрэнгүй / Бүртгүүлэх'}</Button>
              <Button as={Link} to={`/olympiads/${o.slug}/roster`} size="sm" variant="outline-secondary">Бүртгэлийн жагсаалт</Button>
              {user?.is_staff && (
                <>
                  <Button as={Link} to={`/admin/olympiads/${o.slug}/edit`} size="sm" variant="outline-primary">Засах</Button>
                  <Button as={Link} to={`/admin/olympiads/${o.slug}`} size="sm" variant="outline-dark">Админ</Button>
                </>
              )}
            </div>
          </Card.Body>
        </Card>
      ))}
      {!loading && pages > 1 && (
        <Pagination className="justify-content-center mt-4">
          <Pagination.Prev disabled={page <= 1} onClick={() => go(tab, page - 1)} />
          {pageNums.map((p, i) => (p === '…'
            ? <Pagination.Ellipsis key={`e${i}`} disabled />
            : <Pagination.Item key={p} active={p === page} onClick={() => go(tab, p)}>{p}</Pagination.Item>))}
          <Pagination.Next disabled={page >= pages} onClick={() => go(tab, page + 1)} />
        </Pagination>
      )}
    </Container>
  );
}

export default OlympiadsPage;
