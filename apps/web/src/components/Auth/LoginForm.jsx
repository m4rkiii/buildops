import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle, User, RefreshCw, CheckCircle2 } from 'lucide-react';
import GoogleButton from './GoogleButton';

export default function LoginForm({ onSuccess }) {
  const { signInWithUsernameOrEmail, resendVerificationEmail } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isUnconfirmed, setIsUnconfirmed] = useState(false);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsUnconfirmed(false);
    setResendSuccess(false);

    if (!identifier || !password) {
      setError('Please enter your username or email, and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithUsernameOrEmail(identifier, password);
      if (onSuccess) onSuccess();
    } catch (err) {
      if (err.isEmailUnconfirmed) {
        setIsUnconfirmed(true);
        setUnconfirmedEmail(err.resolvedEmail || identifier);
        setError('Your email address has not been confirmed yet. Please verify your inbox before signing in.');
      } else {
        setError(err.message || 'Invalid login credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!unconfirmedEmail) return;
    setResending(true);
    setResendSuccess(false);
    try {
      await resendVerificationEmail(unconfirmedEmail);
      setResendSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to resend confirmation email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Google OAuth Authentication */}
      <GoogleButton label="Sign in with Google" />

      {/* Divider */}
      <div className="relative flex items-center my-2">
        <div className="flex-grow border-t border-beige-300"></div>
        <span className="flex-shrink mx-3 text-[10px] text-brown-400 uppercase tracking-wider font-bold">
          Or Sign In with Username / Email
        </span>
        <div className="flex-grow border-t border-beige-300"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error Alert Box */}
        {error && (
          <div className="bg-beige-100 border border-brown-600 rounded-xl p-3.5 space-y-2 text-brown-900 text-xs font-medium">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brown-700" />
              <span className="leading-snug">{error}</span>
            </div>

            {/* Email Unconfirmed Resend Action */}
            {isUnconfirmed && (
              <div className="pt-2 border-t border-beige-300 flex flex-col gap-2">
                {resendSuccess ? (
                  <div className="flex items-center space-x-1.5 text-brown-800 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-brown-700" />
                    <span>Confirmation email resent! Please check your inbox.</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="w-full bg-brown-800 hover:bg-brown-700 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition shadow-sm disabled:opacity-50"
                  >
                    {resending ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                    ) : (
                      <Mail className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>Resend Confirmation Email to {unconfirmedEmail}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Username or Email Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">
            Username or Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              {identifier.includes('@') ? <Mail className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or email address"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-xs font-bold text-brown-700 mb-1.5 uppercase tracking-wider">Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brown-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brown-800 hover:bg-brown-700 text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold transition disabled:opacity-50 mt-2 border border-white/25 shadow-md shadow-brown-900/15"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <LogIn className="w-4 h-4 text-white" />
              <span>Sign In to BuildOps</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
