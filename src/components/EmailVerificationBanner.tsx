import { useState } from 'react';
import { AlertCircle, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function EmailVerificationBanner() {
  const {
    firebaseUser,
    emailVerified,
    verificationError,
    resendCooldown,
    resendVerificationEmail,
    refreshAuthAndProfile,
  } = useAuth();
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  if (!firebaseUser || emailVerified) return null;

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    try {
      const result = await resendVerificationEmail();
      if (result.sent) {
        setFeedback({
          text: 'Verification email sent. Please check your inbox and spam or junk folder.',
          isError: false,
        });
      } else {
        setFeedback({
          text: result.error || 'Unable to send verification email right now.',
          isError: true,
        });
      }
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setFeedback(null);
    try {
      const verified = await refreshAuthAndProfile();
      if (!verified) {
        setFeedback({
          text: 'Email status is still unverified. Click the verification link in your email first, then refresh.',
          isError: true,
        });
      }
    } catch {
      setFeedback({
        text: 'Unable to refresh verification status right now. Please try again.',
        isError: true,
      });
    } finally {
      setRefreshing(false);
    }
  };

  const activeError = feedback?.isError ? feedback.text : verificationError;

  return (
    <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-amber-950">
              Email Verification Required
            </p>
            <span className="text-xs font-semibold text-amber-800">
              · Status: Unverified
            </span>
          </div>
          <p className="text-xs text-amber-800 mt-1">
            Verify <span className="font-medium">{firebaseUser.email}</span> to submit your profile
            for approval and upload photos.
          </p>
          {feedback && !feedback.isError && (
            <p className="mt-1.5 text-xs font-medium text-teal-800">{feedback.text}</p>
          )}
          {activeError && (
            <p className="mt-1.5 text-xs font-medium text-rose-700 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{activeError}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => void handleResend()}
          disabled={sending || resendCooldown > 0}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-amber-300 text-amber-900 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
        >
          {sending
            ? 'Sending...'
            : resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : 'Resend Verification Email'}
        </button>
        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Checking...' : "I've Verified"}
        </button>
      </div>
    </div>
  );
}
