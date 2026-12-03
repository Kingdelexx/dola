'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import RocketLoader from '@/components/RocketLoader';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/password-reset/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message || 'If an account with that email exists, we have sent a password reset link.');
      } else {
        setError(data.error || 'Could not process your request. Please try again.');
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setError('Network connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your registered email address and we'll send you a link to reset your password."
      badge="Account Recovery"
      badgeColor="amber"
      backHref="/login/adult"
      backLabel="Back to Sign In"
      maxWidth="max-w-md"
      footerPrompt={{
        text: 'Remembered your password?',
        linkText: 'Sign In Here',
        linkHref: '/login/adult',
      }}
    >
      <RocketLoader
        isLoading={isLoading}
        title="Sending Reset Link..."
        subTitle="Checking your account and preparing your recovery email..."
      />

      {success ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-2.5 text-left">
            <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
          <Link
            href="/login/adult"
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center transition-all"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. parent@gmail.com"
                className="w-full px-4 py-3.5 pl-11 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-amber-400 focus:bg-white text-slate-900 font-bold text-sm outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                autoFocus
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_5px_0_#b45309] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Send Reset Link</span>
            <span>&rarr;</span>
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
