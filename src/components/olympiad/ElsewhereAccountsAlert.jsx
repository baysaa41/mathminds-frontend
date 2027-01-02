// src/components/olympiad/ElsewhereAccountsAlert.jsx
// Ижил имэйлтэй өөр account-д олимпиадын бүртгэл байвал сануулна (жишээ нь Google-ээр орж тусдаа account үүсгэсэн)

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-bootstrap';
import { getMeRegistrationsElsewhere } from '../../services/olympiadService';

function ElsewhereAccountsAlert() {
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    getMeRegistrationsElsewhere().then((d) => setAccounts(d.accounts || [])).catch(() => {});
  }, []);

  if (!accounts.length) return null;
  return (
    <Alert variant="warning">
      <div className="fw-semibold mb-1">Таны имэйлтэй өөр MathMinds account-д олимпиадын бүртгэл байна.</div>
      <ul className="mb-1 ps-3">
        {accounts.map((a, i) => (
          <li key={i}>
            {a.login} нэвтэрдэг account
            {a.students.length > 0 && <> — сурагч: {a.students.join(', ')}</>}
          </li>
        ))}
      </ul>
      <div className="small">Энэ account-аас гараад тэр account-аараа нэвтэрвэл бүртгэл, оноо харагдана.</div>
    </Alert>
  );
}

export default ElsewhereAccountsAlert;
