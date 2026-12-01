import { useState } from 'react';
import { MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function EmailVerificationBanner() {
  const { firebaseUser, emailVerified, resendVerificationEmail, refreshAuthAndProfile } =
    useAuth();
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!firebaseUser || emailVerified) return null;

  const handleResend = async () => {
    setSending(true);
    setFeedback('');
    try {
      await resendVerificationEmail();
      setFeedback('Verification link sent. Please check your inbox and spam folder.');
    } catch {
      setFeedback('Unable to send email right now. Please wait a moment and try again.');
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setFeedback('');
    try {
      await refreshAuthAndProfile();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-950">
            Verify your email address to unlock submissions and uploads
          </p>
          <p className="text-xs text-amber-800 mt-1">
            We sent a verification link to <span className="font-medium">{firebaseUser.email}</span>.
            {feedback && <span className="block mt-1 font-medium text-teal-800">{feedback}</span>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleResend}
          disabled={sending}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-amber-300 text-amber-900 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap cursor-pointer"
        >
          {sending ? 'Sending...' : 'Resend Email'}
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors whitespace-nowrap cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          I&apos;ve Verified
        </button>
      </div>
    </div>
  );
}
