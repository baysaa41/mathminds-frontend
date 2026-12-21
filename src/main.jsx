// frontend/src/main.jsx

import React from 'react';
import * as Sentry from '@sentry/react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import './styles/x-feed.css';
import { AuthProvider } from './context/AuthContext.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import { MathJaxContext } from 'better-react-mathjax';
import { mathJaxConfig } from './mathjax.config.js';

// ✅ React Query import
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// (!!!) 1. "БЭЛЭГНИЙ ХАЙРЦАГ"-ИЙГ ИМПОРТЛОХ
// (Та энэ файлыг frontend/src/context/PrefillContext.jsx гэж үүсгэсэн гэж үзлээ)
import { PrefillProvider } from './context/PrefillContext.jsx';
import { captureAttribution } from './utils/attribution';
import { bootViewAs } from './api/viewAsBoot.js';
import ViewAsBanner from './components/ViewAsBanner.jsx';

// Sentry (A2): браузерын алдааг mathminds.sentry.io руу илгээнэ. DSN нь .env.production-д,
// dev дээр хоосон тул идэвхгүй. Сурагчид насанд хүрээгүй тул PII/дэлгэц бичлэг (replay) илгээхгүй.
// Хуучин chunk-ийн улмаас reload хийж буй үед (доорх vite:preloadError) Vite import()-ийг
// undefined-ээр шийддэг тул React.lazy "reading 'default'"-оор унадаг — хуудас reload болж буй тул шуугиан.
let reloadingForStaleChunk = false;

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    // Зөвхөн манай bundle (/assets/*.js)-аас гарсан алдааг илгээнэ. FB/Instagram in-app
    // browser, өргөтгөл зэрэг хуудсанд шигтгэсэн гадны скриптийн алдаа (жишээ: "Error: Na"
    // at /login:524) манайх биш.
    allowUrls: [/\/assets\/[^/]+\.js/],
    beforeSend(event) {
      if (reloadingForStaleChunk) return null;
      // better-react-mathjax (v2 ба v3 аль алинд) typeset-ийн promise шийдэгдэхээс өмнө
      // <MathJax> unmount болбол ref=null-ээр typesetClear дуудаж ингэж унадаг. Элемент
      // аль хэдийн DOM-оос алга тул хэрэглэгчид нөлөөгүй — шуугиан.
      const msg = event.exception?.values?.[0]?.value || '';
      if (/^Typesetting failed: Cannot read properties of null/.test(msg)) return null;
      // @chatscope (дотор нь perfect-scrollbar) touch swipe-ийн инерцийн setInterval нь
      // MessageList unmount (destroy → element=null) болсны дараа ч үргэлжилж scrollTop-оор унадаг
      // (iOS-д чатыг гүйлгээд өөр хуудас руу шилжихэд). Хуудас аль хэдийн солигдсон — шуугиан.
      const mech = event.exception?.values?.[0]?.mechanism?.type || '';
      if (mech.endsWith('setInterval') && /scrollTop/.test(msg) && /null/.test(msg)) return null;
      return event;
    },
  });
}

// Deploy хийсний дараа хуучин таб устгагдсан chunk-ийг lazy-load хийх гэж унадаг
// ("Importing a module script failed" / "Failed to fetch dynamically imported module").
// Шинэ index.html авахын тулд нэг удаа reload хийнэ; 10 сек дотор давтагдвал гогцоо үүсгэхгүй.
window.addEventListener('vite:preloadError', (event) => {
  let last = 0;
  try { last = Number(sessionStorage.getItem('chunkReloadAt')) || 0; } catch { /* storage хаалттай */ }
  if (Date.now() - last < 10000) return; // аль хэдийн reload хийсэн → Sentry-д явуулна
  try { sessionStorage.setItem('chunkReloadAt', String(Date.now())); } catch { /* ignore */ }
  reloadingForStaleChunk = true;
  event.preventDefault();
  window.location.reload();
});

// Facebook-ийн пост гэх мэт UTM-тэй холбоосоор орж ирснийг бүртгэнэ
captureAttribution();

// React Query client үүсгэх
const queryClient = new QueryClient();

// «Сурагчаар харах» tab: token-ийг sessionStorage-д хийгээд шилжинэ (render хийхгүй)
const redirectingForViewAs = bootViewAs();

if (!redirectingForViewAs) ReactDOM.createRoot(document.getElementById('root'), {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ViewAsBanner />
          <PrefillProvider>
            <MathJaxContext version={3} config={mathJaxConfig}>
              <App />
            </MathJaxContext>
          </PrefillProvider>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
