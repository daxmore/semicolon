import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function MissingConfigScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-6 text-zinc-900">
      <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm space-y-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold text-2xl flex items-center justify-center mx-auto">
          ;
        </div>
        <h1 className="text-xl font-bold font-heading">Semicolon Setup Required</h1>
        <p className="text-sm text-zinc-600 leading-relaxed">
          This build is missing Supabase environment variables. Create a{' '}
          <code className="px-1.5 py-0.5 rounded bg-zinc-100 text-xs font-mono">.env</code> file
          with <code className="px-1 py-0.5 rounded bg-zinc-100 text-xs font-mono">VITE_SUPABASE_URL</code>{' '}
          and <code className="px-1 py-0.5 rounded bg-zinc-100 text-xs font-mono">VITE_SUPABASE_ANON_KEY</code>,
          then rebuild and sync Android.
        </p>
      </div>
    </div>
  );
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-6 text-zinc-900">
          <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-8 shadow-sm space-y-3 text-center">
            <h1 className="text-lg font-bold text-rose-700">Something went wrong</h1>
            <p className="text-xs text-zinc-600 break-words">{this.state.error.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const root = createRoot(document.getElementById('root'));

if (!supabaseUrl || !supabaseAnonKey) {
  root.render(
    <StrictMode>
      <MissingConfigScreen />
    </StrictMode>
  );
} else {
  import('./App.jsx').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </StrictMode>
    );
  });
}
