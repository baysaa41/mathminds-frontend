// src/utils/openViewAs.js
// «Сурагчаар харах»: backend-ээс зөвхөн унших token аваад шинэ tab-д
// сурагчийн нүдээр клубын хуудсыг нээнэ (api/viewAsBoot.js хүлээж авна).

import apiClient from '../api/axiosConfig';

/**
 * Товч дарсан үйлдлийн дотор (await-ээс өмнө) дуудах ёстой — эс бөгөөс popup blocker хаана.
 * @returns {Promise<void>} алдаа гарвал err-ийг шиднэ (tab-ийг хаана)
 */
export async function openViewAs(clubId, username) {
  const win = window.open('', '_blank');
  try {
    const res = await apiClient.post(`/api/clubs/${clubId}/view_as/`, { username });
    const params = new URLSearchParams({
      token: res.data.token,
      expires_in: String(res.data.expires_in),
      name: res.data.student?.name || username,
      username,
      next: `/clubs/${clubId}`,
    });
    const url = `/view-as#${params.toString()}`;
    if (win) {
      win.opener = null;
      win.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener');
    }
  } catch (err) {
    win?.close();
    throw err;
  }
}
