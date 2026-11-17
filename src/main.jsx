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

// Sentry (A2): браузерын алдааг mathminds.sentry.io руу илгээнэ. DSN нь .env.production-д,
// dev дээр хоосон тул идэвхгүй. Сурагчид насанд хүрээгүй тул PII/дэлгэц бичлэг (replay) илгээхгүй.
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    tracesSampleRate: 0,
  });
}

// Facebook-ийн пост гэх мэт UTM-тэй холбоосоор орж ирснийг бүртгэнэ
captureAttribution();

// React Query client үүсгэх
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root'), {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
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
