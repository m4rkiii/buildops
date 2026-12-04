import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { CheckCircle2, AlertCircle, Loader2, Crown, ArrowRight } from 'lucide-react';

export default function AuthCallback({ onComplete }) {
  const [status, setStatus] = useState('processing'); // 'processing' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function handleCallback() {
      try {
        const hash = window.location.hash;
        const search = window.location.search;
        const params = new URLSearchParams(search || hash.replace('#', '?'));

        const code = params.get('code');
        const error = params.get('error');
        const errorDescription = params.get('error_description');

        if (error || errorDescription) {
          setStatus('error');
          setErrorMessage(errorDescription || error || 'Email confirmation link invalid or expired.');
          return;
        }

        if (code) {
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            setStatus('error');
            setErrorMessage(exchangeError.message || 'Failed to exchange authentication code for session.');
            return;
          }
          if (data.session) {
            setStatus('success');
            setTimeout(() => {
              window.location.hash = '';
              if (onComplete) onComplete();
            }, 2500);
            return;
          }
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setStatus('success');
          setTimeout(() => {
            window.location.hash = '';
            if (onComplete) onComplete();
          }, 2000);
        } else {
          setStatus('error');
          setErrorMessage('No authentication code or active session detected.');
        }
      } catch (err) {
        setStatus('error');
        setErrorMessage(err.message || 'An unexpected authentication callback error occurred.');
      }
    }

    handleCallback();
  }, [onComplete]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="bg-white border border-beige-300 rounded-3xl max-w-md w-full p-8 shadow-xl text-center space-y-6 ring-4 ring-white/60">
        <div className="w-14 h-14 bg-brown-800 rounded-2xl mx-auto flex items-center justify-center border border-white/30 shadow-lg">
          <Crown className="w-7 h-7 text-white" />
        </div>

        {status === 'processing' && (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Loader2 className="w-8 h-8 text-brown-700 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-brown-900">
              Finalizing Email Verification...
            </h2>
            <p className="text-xs text-brown-500">
              Exchanging PKCE token &amp; synchronizing your security credentials with BuildOps Sentinel.
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-beige-100 text-brown-800 rounded-full mx-auto flex items-center justify-center border border-beige-300">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-brown-900">
              Email Verified Successfully!
            </h2>
            <p className="text-xs text-brown-500">
              Your email address has been confirmed. Redirecting you to your BuildOps construction dashboard...
            </p>
            <button
              onClick={() => { window.location.hash = ''; if (onComplete) onComplete(); }}
              className="btn-aserre-gold w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-beige-100 text-brown-800 rounded-full mx-auto flex items-center justify-center border border-brown-300">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-brown-900">
              Verification Failed
            </h2>
            <div className="bg-beige-100 border border-brown-300 rounded-xl p-3.5 text-xs text-brown-800 text-left">
              {errorMessage}
            </div>
            <button
              onClick={() => { window.location.hash = ''; if (onComplete) onComplete(); }}
              className="btn-aserre-gold w-full py-2.5 rounded-xl text-xs font-semibold"
            >
              Return to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
