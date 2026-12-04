import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/Auth/LoginForm';
import RegisterForm from './components/Auth/RegisterForm';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AuthCallback from './components/Auth/AuthCallback';
import EmailVerificationBanner from './components/Auth/EmailVerificationBanner';
import ProjectList from './components/Projects/ProjectList';
import ProjectDetail from './components/Projects/ProjectDetail';
import NotificationCenter from './components/Notifications/NotificationCenter';
import { Shield, CheckCircle2, AlertCircle, LogOut, Crown } from 'lucide-react';

function DashboardContent() {
  const { user, token, logout, isSupabaseConfigured } = useAuth();
  const [selectedProject, setSelectedProject] = useState(null);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [apiStatus, setApiStatus] = useState('checking');
  const [mlStatus, setMlStatus] = useState('checking');
  const [isCallbackRoute, setIsCallbackRoute] = useState(
    window.location.hash.includes('auth-callback') || window.location.search.includes('code=')
  );

  useEffect(() => {
    const handleHashChange = () => {
      setIsCallbackRoute(
        window.location.hash.includes('auth-callback') || window.location.search.includes('code=')
      );
    };

    window.addEventListener('hashchange', handleHashChange);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://buildops-api-33fl.onrender.com';
    const ML_BASE_URL = import.meta.env.VITE_ML_BASE_URL || 'http://localhost:8000';

    // Check API health
    fetch(`${API_BASE_URL}/health`)
      .then(res => res.json())
      .then(data => setApiStatus(data.status === 'ok' ? 'online' : 'error'))
      .catch(() => setApiStatus('offline'));

    // Check ML Service health
    fetch(`${ML_BASE_URL}/health`)
      .then(res => res.json())
      .then(data => setMlStatus(data.status === 'ok' ? 'online' : 'error'))
      .catch(() => setMlStatus('offline'));

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (isCallbackRoute) {
    return (
      <div className="min-h-screen bg-beige-100 text-brown-900 flex flex-col font-sans justify-center">
        <AuthCallback onComplete={() => setIsCallbackRoute(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-100 text-brown-900 flex flex-col font-sans">
      {/* Header */}
      <header className="glass-header-aserre px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-brown-800 rounded-2xl text-white border border-white/30 shadow-md shadow-brown-900/15">
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-brown-900">
                BuildOps <span className="text-brown-500 font-semibold">Sentinel</span>
              </h1>
            </div>
            <p className="text-xs text-brown-400 tracking-wide font-medium">
              Premier Construction Risk Intelligence Platform
            </p>
          </div>
        </div>

        {/* User Profile & Notification Center */}
        <div className="flex items-center space-x-3.5">
          {user && <NotificationCenter />}
          {user ? (
            <div className="flex items-center space-x-3 bg-white border border-beige-300 rounded-2xl px-3.5 py-1.5 shadow-sm">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-8 h-8 rounded-full border-2 border-beige-200 object-cover shrink-0 transition"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-brown-800 text-white flex items-center justify-center font-bold text-xs border border-white/40 shrink-0 shadow-sm">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-brown-900">{user.full_name}</div>
                <div className="text-[10px] text-brown-500 uppercase tracking-wider font-bold">{user.role}</div>
              </div>
              <button
                onClick={() => { setSelectedProject(null); logout(); }}
                title="Sign Out"
                className="p-1.5 hover:bg-beige-100 rounded-xl text-brown-500 hover:text-brown-900 transition border border-transparent hover:border-beige-300"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-brown-800 border border-beige-300 shadow-sm">
              Authentication Required
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
        {!user ? (
          /* Authentication Container (Sign In & Sign Up with Username/Email & Google OAuth) */
          <div className="max-w-md mx-auto bg-white rounded-3xl p-7 space-y-5 my-8 shadow-xl shadow-brown-900/10 border border-beige-300 ring-4 ring-white/60">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-brown-800 rounded-2xl mx-auto flex items-center justify-center border border-white/30 shadow-lg shadow-brown-900/20">
                <Crown className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold text-brown-900 tracking-tight pt-1">
                Welcome to <span className="text-brown-500">BuildOps</span>
              </h2>
              <p className="text-xs text-brown-400 font-medium">
                Access AI predictive risk analytics &amp; construction oversight.
              </p>
            </div>

            {/* Auth Tab Controls */}
            <div className="flex bg-beige-100 p-1.5 rounded-2xl border border-beige-300">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  authTab === 'login'
                    ? 'bg-brown-800 text-white shadow-sm'
                    : 'text-brown-500 hover:text-brown-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  authTab === 'register'
                    ? 'bg-brown-800 text-white shadow-sm'
                    : 'text-brown-500 hover:text-brown-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Tab View */}
            {authTab === 'login' ? (
              <LoginForm onSuccess={() => {}} />
            ) : (
              <RegisterForm onSuccess={() => setAuthTab('login')} />
            )}

            <div className="pt-3 text-[11px] text-brown-400 text-center border-t border-beige-200 font-medium">
              Protected by BuildOps Security &amp; Supabase Auth Engine
            </div>
          </div>
        ) : (
          /* Protected Main Dashboard Area */
          <ProtectedRoute>
            <EmailVerificationBanner />
            {selectedProject ? (
              <ProjectDetail
                project={selectedProject}
                onBack={() => setSelectedProject(null)}
                token={token}
              />
            ) : (
              <div className="space-y-6">
                <ProjectList onSelectProject={(proj) => setSelectedProject(proj)} />

                {/* System Services Health */}
                <div className="pt-6 border-t border-beige-300">
                  <h3 className="text-xs font-bold text-brown-500 mb-3 uppercase tracking-wider">
                    System Infrastructure Health
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                    <div className="bg-white border border-beige-300 rounded-2xl p-4 flex items-center justify-between text-xs shadow-sm">
                      <span className="text-brown-900 font-semibold">React Web Dashboard</span>
                      <span className="text-brown-800 font-bold flex items-center bg-beige-100 px-2.5 py-1 rounded-lg border border-beige-300">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-brown-700" /> ONLINE
                      </span>
                    </div>

                    <div className="bg-white border border-beige-300 rounded-2xl p-4 flex items-center justify-between text-xs shadow-sm">
                      <span className="text-brown-900 font-semibold">Supabase Auth Engine</span>
                      <span className="text-brown-800 font-bold flex items-center bg-beige-100 px-2.5 py-1 rounded-lg border border-beige-300">
                        <Shield className="w-3.5 h-3.5 mr-1 text-brown-700" />
                        {isSupabaseConfigured ? 'READY (PKCE)' : 'HYBRID MOCK'}
                      </span>
                    </div>

                    <div className="bg-white border border-beige-300 rounded-2xl p-4 flex items-center justify-between text-xs shadow-sm">
                      <span className="text-brown-900 font-semibold">Core Express API</span>
                      <span className={`font-bold flex items-center px-2.5 py-1 rounded-lg border ${
                        apiStatus === 'online'
                          ? 'bg-brown-800 text-white border-brown-800'
                          : 'bg-beige-100 text-brown-700 border-beige-300'
                      }`}>
                        {apiStatus === 'online' ? <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-white" /> : <AlertCircle className="w-3.5 h-3.5 mr-1 text-brown-700" />}
                        {apiStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="bg-white border border-beige-300 rounded-2xl p-4 flex items-center justify-between text-xs shadow-sm">
                      <span className="text-brown-900 font-semibold">FastAPI ML Microservice</span>
                      <span className={`font-bold flex items-center px-2.5 py-1 rounded-lg border ${
                        mlStatus === 'online'
                          ? 'bg-brown-800 text-white border-brown-800'
                          : 'bg-beige-100 text-brown-700 border-beige-300'
                      }`}>
                        {mlStatus === 'online' ? <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-white" /> : <AlertCircle className="w-3.5 h-3.5 mr-1 text-brown-700" />}
                        {mlStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </ProtectedRoute>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-beige-300 bg-white/60 backdrop-blur-sm px-6 py-5 text-center text-xs text-brown-500 font-medium">
        BuildOps Construction Ltd &bull; Architectural Intelligence &amp; NCA Compliance
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
