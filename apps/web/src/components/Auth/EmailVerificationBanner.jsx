import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

export default function EmailVerificationBanner() {
  const { user, resendVerificationEmail, isEmailUnverified } = useAuth();
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(null); // 'success' | 'error' | null

  if (!isEmailUnverified || !user) return null;

  const handleResend = async () => {
    setResending(true);
    setResendStatus(null);
    try {
      await resendVerificationEmail(user.email);
      setResendStatus('success');
    } catch (err) {
      setResendStatus('error');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-white border border-beige-300 rounded-2xl p-5 shadow-md mb-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-brown-800 text-white rounded-xl border border-white/20 shrink-0 shadow-sm">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-brown-900 tracking-tight">
              Please Verify Your Email Address
            </h4>
            <p className="text-xs text-brown-500 mt-1 leading-relaxed">
              A verification link was sent to <strong className="text-brown-900">{user.email}</strong>. Please check your inbox and confirm your email to activate full platform access.
            </p>
            {resendStatus === 'success' && (
              <div className="mt-2.5 p-2.5 bg-beige-100 border border-beige-300 rounded-xl text-xs text-brown-900 flex items-center font-bold">
                <CheckCircle2 className="w-4 h-4 mr-1.5 text-brown-700 shrink-0" />
                Verification email resent successfully! Check your inbox.
              </div>
            )}
            {resendStatus === 'error' && (
              <div className="mt-2.5 p-2.5 bg-beige-100 border border-brown-400 rounded-xl text-xs text-brown-900 flex items-center font-bold">
                <AlertCircle className="w-4 h-4 mr-1.5 text-brown-700 shrink-0" />
                Could not resend email. Please try again shortly.
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleResend}
          disabled={resending}
          className="bg-brown-800 hover:bg-brown-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 flex items-center space-x-2 transition border border-white/20 shadow-sm disabled:opacity-50"
        >
          {resending ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-white" />
              <span>Resend Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
