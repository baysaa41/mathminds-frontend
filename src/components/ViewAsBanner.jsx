// src/components/ViewAsBanner.jsx
// «Сурагчаар харах» tab-д доод талд байнга харагдах анхааруулга + гарах товч.

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { isViewAs, getViewAsInfo, endViewAs } from '../api/tokenStore';
import apiCache from '../api/apiCache';

const minutesLeft = (expiresAt) => Math.max(0, Math.ceil((expiresAt - Date.now()) / 60000));

export default function ViewAsBanner() {
  const [info] = useState(() => (isViewAs() ? getViewAsInfo() : null));
  const [left, setLeft] = useState(() => (info?.expiresAt ? minutesLeft(info.expiresAt) : null));

  useEffect(() => {
    if (!info?.expiresAt) return undefined;
    const t = setInterval(() => setLeft(minutesLeft(info.expiresAt)), 30000);
    return () => clearInterval(t);
  }, [info]);

  if (!info) return null;

  const exit = () => {
    endViewAs();
    apiCache.clearAll();
    window.close();
    // Скриптээр нээгдээгүй tab хаагдахгүй — тэгвэл багшийн өөрийн session руу буцна
    window.location.replace('/');
  };

  return (
    <div
      role="status"
      className="d-flex align-items-center justify-content-center gap-2 flex-wrap px-3 py-2 text-white small"
      style={{
        position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 2000,
        background: '#b45309', boxShadow: '0 -2px 8px rgba(0,0,0,.2)',
      }}
    >
      <Eye size={16} />
      <span>
        Та <b>{info.name || info.username}</b>-ийн нүдээр харж байна — зөвхөн үзэх горим, юу ч хадгалагдахгүй.
        {left != null && <> ({left > 0 ? `${left} мин үлдсэн` : 'хугацаа дууссан'})</>}
      </span>
      <button type="button" className="btn btn-light btn-sm py-0" onClick={exit}>
        Гарах
      </button>
    </div>
  );
}
