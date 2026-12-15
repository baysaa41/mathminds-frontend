// src/components/HomeRedirect.jsx
// "/" хаягт хэрэглэгчийн site_role-д тохирсон dashboard руу чиглүүлэх,
// тохирох dashboard байхгүй бол feed харуулах.

import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../services/authService';
import Feed from './Feed';

function HomeRedirect() {
  const user = authService.getUser();

  // Admin (is_staff) хэрэглэгч ч бусадтай адил site_role-оороо чиглэнэ —
  // админ самбар руу толгойн цэсний «Админ» холбоосоор орно.
  if (user?.site_role === 'TEACHER') {
    return <Navigate to="/teacher-dashboard" replace />;
  }
  if (user?.site_role === 'STUDENT') {
    return <Navigate to="/dashboard" replace />;
  }
  if (user?.site_role === 'PARENT') {
    return <Navigate to="/parent-dashboard" replace />;
  }

  return <Feed />;
}

export default HomeRedirect;
