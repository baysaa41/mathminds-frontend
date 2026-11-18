// src/pages/PracticeLeaderboardPage.jsx
// Бэлтгэлийн үеийн нэгдсэн эрэмбийн самбар — nick нэрээр, нэвтрэлтгүй үзнэ (дүрэм 3.7)

import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Container, Table, Spinner, Alert, Nav, Badge } from 'react-bootstrap';
import { getPracticeLeaderboard } from '../services/practiceService';

function PracticeLeaderboardPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getPracticeLeaderboard(slug, category)
      .then(setData)
      .catch(() => setError('Эрэмбийн самбар татахад алдаа гарлаа'))
      .finally(() => setLoading(false));
  }, [slug, category]);

  return (
    <Container className="py-4" style={{ maxWidth: 760 }}>
      <h1 className="h4 mb-1">Бэлтгэлийн үеийн эрэмбийн самбар</h1>
      <p className="text-muted small mb-3">
        Тойрог бүрт анги доторх байраар оноо олгоно: топ 1% — 100, топ 10% — 50, топ 30% — 25,
        оролцсон — 10. Самбарт зөвхөн nick нэр харагдана. Уралдааны эрэмбэд нөлөөлөхгүй.
      </p>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading && <Spinner animation="border" size="sm" />}

      {data && !loading && (
        <>
          {data.categories.length > 1 && (
            <Nav variant="pills" className="mb-3" activeKey={String(data.category?.id)}>
              {data.categories.map((c) => (
                <Nav.Item key={c.id}>
                  <Nav.Link eventKey={String(c.id)} onClick={() => setParams({ category: c.id })}>
                    {c.name}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          )}
          {data.category && (
            <p className="small text-muted">
              {data.category.name} · дүн гарсан тойрог: {data.finalized_rounds}
            </p>
          )}
          {data.rows.length === 0 ? (
            <Alert variant="light">Дүн гарсан тойрог хараахан алга.</Alert>
          ) : (
            <Table size="sm" hover responsive>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>Байр</th>
                  <th>Nick нэр</th>
                  <th className="text-end">Оноо</th>
                  <th className="text-end">Тойрог</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r, i) => (
                  <tr key={i} className={r.is_me ? 'table-primary' : undefined}>
                    <td>{r.rank}</td>
                    <td>
                      {r.name} {r.is_me && <Badge bg="primary">Та</Badge>}
                    </td>
                    <td className="text-end fw-semibold">{r.total}</td>
                    <td className="text-end">{r.rounds}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <Link to={`/practice/${slug}`} className="small">
            Миний дасгалын тойргууд →
          </Link>
        </>
      )}
    </Container>
  );
}

export default PracticeLeaderboardPage;
