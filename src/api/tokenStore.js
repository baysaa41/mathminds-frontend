// src/api/tokenStore.js
//
// Токен болон хэрэглэгчийн мэдээллийг localStorage-д хадгалах энгийн үйлдлүүд.
//
// Энэ модуль нь `axiosConfig` болон `authService`-д хамт хэрэгтэй байдаг тул
// тусад нь гаргасан: `axiosConfig` → `authService` → `axiosConfig` гэсэн
// дугуй хамаарал үүсэхээс сэргийлнэ. Ямар ч модулийг импортлохгүй.

//
// «Сурагчаар харах» (view-as) горим: багшийн нээсэн шинэ tab-д сурагчийн
// зөвхөн унших token-ийг sessionStorage-д (зөвхөн тэр tab-д) хадгална.
// Ингэснээр багшийн localStorage дахь өөрийн нэвтрэлт огт хөндөгдөхгүй.
// Энэ горимд refresh token байхгүй — хугацаа дуусвал tab-ийн session л цэвэрлэгдэнэ.

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

const VIEW_AS_TOKEN_KEY = 'view_as_token';
const VIEW_AS_USER_KEY = 'view_as_user';
const VIEW_AS_INFO_KEY = 'view_as_info';

function session() {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** Энэ tab «сурагчаар харах» горимд байгаа эсэх. */
export function isViewAs() {
  return !!session()?.getItem(VIEW_AS_TOKEN_KEY);
}

/** View-as горимыг эхлүүлнэ (зөвхөн энэ tab). info: { name, username, expiresAt } */
export function startViewAs(token, info) {
  const s = session();
  if (!s) return false;
  s.setItem(VIEW_AS_TOKEN_KEY, token);
  s.setItem(VIEW_AS_INFO_KEY, JSON.stringify(info || {}));
  s.removeItem(VIEW_AS_USER_KEY);
  return true;
}

export function getViewAsInfo() {
  if (!isViewAs()) return null;
  try {
    return JSON.parse(session().getItem(VIEW_AS_INFO_KEY) || '{}');
  } catch {
    return {};
  }
}

export function endViewAs() {
  const s = session();
  if (!s) return;
  s.removeItem(VIEW_AS_TOKEN_KEY);
  s.removeItem(VIEW_AS_USER_KEY);
  s.removeItem(VIEW_AS_INFO_KEY);
}

// view-as үед sessionStorage-ийн түлхүүр рүү чиглүүлнэ
function store(normalKey) {
  if (!isViewAs()) return { storage: localStorage, key: normalKey };
  const map = { [ACCESS_TOKEN_KEY]: VIEW_AS_TOKEN_KEY, [USER_KEY]: VIEW_AS_USER_KEY };
  return { storage: session(), key: map[normalKey] };
}

export function getToken() {
  const { storage, key } = store(ACCESS_TOKEN_KEY);
  return storage.getItem(key);
}

export function getRefreshToken() {
  if (isViewAs()) return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAccessToken(token) {
  const { storage, key } = store(ACCESS_TOKEN_KEY);
  storage.setItem(key, token);
}

export function setRefreshToken(token) {
  if (isViewAs()) return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function getUser() {
  const { storage, key } = store(USER_KEY);
  const raw = storage.getItem(key);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error parsing stored user:', error);
    return null;
  }
}

export function setUser(user) {
  if (!user) {
    console.warn('tokenStore.setUser: null эсвэл undefined мэдээлэл хүлээн авлаа.');
    return;
  }
  try {
    const { storage, key } = store(USER_KEY);
    storage.setItem(key, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to store user in localStorage:', error);
  }
}

export function isAuthenticated() {
  return !!getToken();
}

export function clearTokens() {
  // View-as tab-д гарах үед багшийн өөрийн нэвтрэлтийг (localStorage) устгахгүй
  if (isViewAs()) {
    endViewAs();
    return;
  }
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('oauth_last_code');
}
