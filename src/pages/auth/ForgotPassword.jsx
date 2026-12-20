import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { supabase } from '../../lib/supabaseClient';
import { Mail, KeyRound, AlertCircle, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import Logo from '../../components/common/Logo';

const emailSchema = yup.object({
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
});

const resetPasswordSchema = yup.object({
  newPassword: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .matches(/[A-Z]/, 'Password must include at least one uppercase letter')
    .matches(/[0-9]/, 'Password must include at least one number')
    .matches(/[\W_]/, 'Password must include at least one special character')
    .required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords must match')
    .required('Please confirm your new password'),
});

/**
 * Email-based password recovery via Supabase Auth.
 * Replaces the previous insecure client-side plaintext security Q&A check.
 * Does not reveal whether an email address is registered (prevents enumeration).
 */
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'sent' | 'recovery' | 'done'
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Detect Supabase recovery link return
    const hash = window.location.hash || '';
    const params = new URLSearchParams(window.location.search);
    if (params.get('type') === 'recovery' || hash.includes('type=recovery')) {
      setStep('recovery');
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setStep('recovery');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: yupResolver(emailSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
  });

  const onEmailSubmit = async (values) => {
    try {
      setServerError('');
      setLoading(true);

      const redirectUrl = `${window.location.origin}/forgot-password?type=recovery`;
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        console.warn('Reset email error:', error.message);
      }

      // Always show the same confirmation message to avoid email enumeration
      setStep('sent');
    } catch (err) {
      console.error(err);
      setServerError('Unable to send reset email right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (values) => {
    try {
      setServerError('');
      setLoading(true);

      const { error } = await supabase.auth.updateUser({ password: values.newPassword });
      if (error) throw error;

      setStep('done');
      setTimeout(() => navigate('/login', { replace: true }), 2000);
    } catch (err) {
      console.error(err);
      setServerError(err.message || 'Failed to update password. The reset link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-stretch sm:items-center justify-center bg-white sm:bg-bg-primary p-0 sm:py-12 sm:px-6 lg:px-8">
      <div
        className="max-w-md w-full flex flex-col justify-center space-y-8 bg-white px-7 py-12 sm:p-10 rounded-none sm:rounded-2xl border-0 sm:border sm:border-zinc-200/80 shadow-none sm:shadow-xl sm:shadow-zinc-200/40 min-h-[100dvh] sm:min-h-0"
        style={{
          paddingTop: 'max(3rem, calc(env(safe-area-inset-top, 0px) + 2rem))',
          paddingBottom: 'max(2rem, calc(env(safe-area-inset-bottom, 0px) + 1.5rem))',
        }}
      >
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <h2 className="text-2xl font-bold font-heading text-zinc-900 tracking-tight">
            {step === 'recovery' ? 'Set new password' : 'Reset password'}
          </h2>
          <p className="text-xs text-zinc-500">
            {step === 'request' && 'Enter your email to receive a secure password reset link.'}
            {step === 'sent' && 'Check your inbox for recovery instructions.'}
            {step === 'recovery' && 'Choose a strong new password for your account.'}
            {step === 'done' && 'Your password has been updated.'}
          </p>
        </div>

        {serverError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{serverError}</span>
          </div>
        )}

        {step === 'request' && (
          <form className="mt-6 space-y-5" onSubmit={handleSubmitEmail(onEmailSubmit)}>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  {...registerEmail('email')}
                  placeholder="developer@example.com"
                  className={`w-full pl-9 pr-4 py-3 bg-zinc-50/50 border rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition min-h-[44px] ${
                    emailErrors.email ? 'border-rose-300 bg-rose-50/30' : 'border-zinc-200'
                  }`}
                />
              </div>
              {emailErrors.email && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{emailErrors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-md shadow-indigo-500/20 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 min-h-[44px]"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {step === 'sent' && (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
              <Mail className="h-6 w-6" />
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              If an account exists for that email, we&apos;ve sent a password reset link. Please check your inbox and spam folder.
            </p>
            <button
              type="button"
              onClick={() => setStep('request')}
              className="text-xs font-semibold text-indigo-600 hover:underline min-h-[44px] px-3"
            >
              Send another link
            </button>
          </div>
        )}

        {step === 'recovery' && (
          <form className="mt-6 space-y-5" onSubmit={handleSubmitPassword(onPasswordSubmit)}>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                New password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <KeyRound className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  autoComplete="new-password"
                  {...registerPassword('newPassword')}
                  placeholder="Min 6 chars, uppercase, number, symbol"
                  className="w-full pl-9 pr-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 min-h-[44px]"
                />
              </div>
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-600 font-medium">
                  {passwordErrors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Confirm new password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                {...registerPassword('confirmPassword')}
                placeholder="Repeat new password"
                className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 min-h-[44px]"
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600 font-medium">
                  {passwordErrors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 min-h-[44px]"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-sm text-zinc-700 font-medium">
              Password updated! Redirecting to sign in...
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-zinc-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-700 transition min-h-[44px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
