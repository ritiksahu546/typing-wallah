import {StrictMode, Component} from 'react';
import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

// Service worker updates: a new deploy must reach visitors without a
// hard refresh. skipWaiting + clientsClaim (vite.config) let the new
// worker take over immediately; here we actively check for updates on
// load, hourly and whenever the tab becomes visible again, and reload
// once when a NEW worker replaces the one that controlled this page.
// First install does not reload (no previous controller), and a reload
// is never forced mid typing-test — the updated worker is already in
// control, so the next full navigation/reload serves the new build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadingForUpdate = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloadingForUpdate) return;
    const inTypingSession = /typing|practice|mock|cpct|custom/i.test(
      window.location.pathname
    );
    if (inTypingSession) return;
    reloadingForUpdate = true;
    window.location.reload();
  });
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      const checkForUpdate = () => {
        registration.update().catch(() => {
          // Offline or transient failure: next check will retry.
        });
      };
      checkForUpdate();
      window.setInterval(checkForUpdate, 60 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate();
      });
    }
  });
}

class RootErrorBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  declare props: {children: ReactNode};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(error: unknown) {
    // Stale lazy chunk after a deploy: reload once to fetch the new build.
    const msg = String((error as Error)?.message || error || '');
    if (/chunk|dynamically imported|Loading/i.test(msg) && !sessionStorage.getItem('tw_chunk_reload')) {
      sessionStorage.setItem('tw_chunk_reload', '1');
      window.location.reload();
    }
  }
  render() {
    if (this.state.failed) {
      return (
        <main style={{maxWidth: 560, margin: '80px auto', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif'}}>
          <h1>Page load nahi hua</h1>
          <p>Something went wrong while loading this page. Reload karke dobara try karo.</p>
          <button type="button" onClick={() => window.location.reload()} style={{padding: '10px 22px', borderRadius: 12, background: '#3155cb', color: '#fff', border: 0, cursor: 'pointer'}}>Reload page</button>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
