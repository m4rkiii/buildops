import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Lock, Phone, UserCheck, AlertCircle, CheckCircle2, ArrowRight, AtSign, Loader2, XCircle } from 'lucide-react';
import GoogleButton from './GoogleButton';

const ROLES = [
  { id: 'contractor', label: 'Contractor', desc: 'Manage projects & submit milestones' },
  { id: 'government_officer', label: 'Gov Officer', desc: 'Monitor public project compliance' },
  { id: 'site_supervisor', label: 'Supervisor', desc: 'Log daily site progress' },
  { id: 'homeowner', label: 'Homeowner', desc: 'Track private build progress' },
  { id: 'nca_regulator', label: 'NCA Regulator', desc: 'Read-only regulatory oversight' }
];

export default function RegisterForm({ onSuccess }) {
  const { signUpWithUsername, checkUsernameAvailability } = useAuth();
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState(null); // 'checking' | 'available' | 'taken' | 'invalid' | null
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('contractor');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  // Debounced username availability check
  useEffect(() => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed) {
      setUsernameStatus(null);
      return;
    }

    if (trimmed.length < 3 || !/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      setUsernameStatus('invalid');
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const res = await checkUsernameAvailability(trimmed);
        const isAvail = typeof res === 'boolean' ? res : Boolean(res?.available);
        setUsernameStatus(isAvail ? 'available' : 'taken');
      } catch {
        setUsernameStatus('available');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [username, checkUsernameAvailability]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username || !fullName || !email || !password || !role) {
      setError('Please fill in all required fields.');
      return;
    }

    if (usernameStatus === 'taken') {
      setError('Username is already taken. Please choose another.');
      return;
    }

    if (usernameStatus === 'invalid') {
      setError('Username must be 3-30 characters (letters, numbers, underscores, or hyphens).');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUpWithUsername({
        username: username.trim().toLowerCase(),
        email: email.trim(),
        password,
        role,
        full_name: fullName,
        phone_number: phoneNumber || undefined
      });

      if (res?.isUnverified) {
        setVerificationPending(true);
      } else {
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationPending) {
    return (
      <div className="space-y-5 pt-2 text-center">
        <div className="w-12 h-12 bg-brown-800 text-white rounded-2xl mx-auto flex items-center justify-center shadow-md">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold text-brown-900 tracking-tight">
            Verify Your Email
          </h3>
          <p className="text-xs text-brown-500">
            A confirmation email was sent to <strong className="text-brown-900">{email}</strong>.
          </p>
        </div>

        <div className="bg-beige-100 border border-beige-300 rounded-xl p-4 text-xs text-brown-700 text-left space-y-2">
          <div className="flex items-center text-brown-900 font-bold mb-1">
            <CheckCircle2 className="w-4 h-4 text-brown-700 mr-1.5 shrink-0" />
            Mandatory Verification Steps:
          </div>
          <p>1. Open your inbox for <strong>{email}</strong>.</p>
          <p>2. Click the confirmation link to activate your username <strong>@{username}</strong>.</p>
          <p>3. Return here to sign in with your username or email.</p>
        </div>

        <button
          onClick={onSuccess}
          className="bg-brown-800 hover:bg-brown-700 text-white w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition shadow-md"
        >
          <span>Return to Sign In</span>
          <ArrowRight className="w-4 h-4 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-1">
      {/* Google OAuth Register/Login */}
      <GoogleButton label="Sign up with Google" />

      {/* Divider */}
      <div className="relative flex items-center my-2">
        <div className="flex-grow border-t border-beige-300"></div>
        <span className="flex-shrink mx-3 text-[10px] text-brown-400 uppercase tracking-wider font-bold">
          Or Register with Username
        </span>
        <div className="flex-grow border-t border-beige-300"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-beige-100 border border-brown-600 rounded-xl p-3.5 flex items-start space-x-2 text-brown-900 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brown-700" />
            <span>{error}</span>
          </div>
        )}

        {/* Username Input with Availability Status */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider">Username *</label>
            {usernameStatus === 'checking' && (
              <span className="text-[11px] text-brown-400 flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin text-brown-500" /> Checking...
              </span>
            )}
            {usernameStatus === 'available' && (
              <span className="text-[11px] text-brown-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-brown-700" /> Available
              </span>
            )}
            {usernameStatus === 'taken' && (
              <span className="text-[11px] text-brown-600 font-semibold flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5 text-brown-600" /> Username taken
              </span>
            )}
            {usernameStatus === 'invalid' && (
              <span className="text-[11px] text-brown-500">Min 3 chars (a-z, 0-9, _)</span>
            )}
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <AtSign className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              placeholder="maina_kamau"
              className={`w-full bg-beige-50 border rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
                usernameStatus === 'available'
                  ? 'border-brown-600 focus:ring-brown-700/15'
                  : usernameStatus === 'taken'
                  ? 'border-brown-400 focus:ring-brown-500/20'
                  : 'border-beige-300 focus:border-brown-700 focus:ring-brown-700/15'
              }`}
            />
          </div>
        </div>

        {/* Full Name Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Full Name *</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Eng. Maina Kamau"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Email Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Email Address *</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maina@buildops.co.ke"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Password (Min 6 chars) *</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Phone Number Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Phone Number (Optional)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+254712345678"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Role Selection Grid */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Select Platform Role *</label>
          <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
            {ROLES.map((r) => (
              <div
                key={r.id}
                onClick={() => setRole(r.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${
                  role === r.id
                    ? 'bg-brown-800 border-brown-800 text-white font-bold shadow-sm'
                    : 'bg-beige-50 border-beige-300 text-brown-700 hover:bg-white hover:border-brown-400'
                }`}
              >
                <div>
                  <div className={`text-xs font-bold ${role === r.id ? 'text-white' : 'text-brown-900'}`}>{r.label}</div>
                  <div className={`text-[11px] ${role === r.id ? 'text-beige-200' : 'text-brown-500'}`}>{r.desc}</div>
                </div>
                {role === r.id && <UserCheck className="w-4 h-4 shrink-0 text-white" />}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || usernameStatus === 'taken' || usernameStatus === 'checking'}
          className="w-full bg-brown-800 hover:bg-brown-700 text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold transition disabled:opacity-50 mt-2 border border-white/25 shadow-md shadow-brown-900/15"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <UserCheck className="w-4 h-4 text-white" />
              <span>Create BuildOps Account</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
