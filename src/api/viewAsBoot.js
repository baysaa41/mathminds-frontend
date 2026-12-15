// src/api/viewAsBoot.js
//
// «Сурагчаар харах» tab-ийг React render хийхээс ӨМНӨ эхлүүлнэ.
// Багш /view-as#token=...&name=...&next=/clubs/12 гэсэн шинэ tab нээнэ.
// Token нь URL-ийн fragment (#)-д байгаа тул сервер, nginx лог руу очихгүй.
// Энд token-ийг sessionStorage-д хийж, fragment-ийг арилгаад next руу шилжинэ.

import { startViewAs } from './tokenStore.js';

const safeNext = (next) => (next && next.startsWith('/') && !next.startsWith('//') ? next : '/');

/** @returns {boolean} true бол хуудас шилжиж байгаа тул render хийх хэрэггүй */
export function bootViewAs() {
  if (window.location.pathname !== '/view-as') return false;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get('token');
  if (!token) {
    window.location.replace('/');
    return true;
  }
  const expiresIn = Number(params.get('expires_in')) || 3600;
  startViewAs(token, {
    name: params.get('name') || '',
    username: params.get('username') || '',
    expiresAt: Date.now() + expiresIn * 1000,
  });
  window.location.replace(safeNext(params.get('next')));
  return true;
}
