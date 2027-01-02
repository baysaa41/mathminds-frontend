// src/services/practiceService.js
// MathMinds Cup-ын бэлтгэлийн үе: дасгалын тойрог, нэгдсэн эрэмбийн самбар, nick нэр (дүрэм 3.6–3.9)

import apiClient from '../api/axiosConfig';

const BASE = '/api/practice';

export const getMyPractice = (slug) => apiClient.get(`${BASE}/${slug}/me/`).then((r) => r.data);

export const getPracticeLeaderboard = (slug, category) =>
  apiClient
    .get(`${BASE}/${slug}/leaderboard/`, { params: category ? { category } : {} })
    .then((r) => r.data);

export const setNickname = (nickname) =>
  apiClient.put(`${BASE}/nickname/`, { nickname }).then((r) => r.data);

export const ROUND_STATE = {
  scheduled: { label: 'Нээгдээгүй', bg: 'secondary' },
  open: { label: 'Нээлттэй', bg: 'success' },
  closed: { label: 'Дүн бодогдож байна', bg: 'warning' },
  finalized: { label: 'Дүн гарсан', bg: 'primary' },
};
