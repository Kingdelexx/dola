'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import WebStudioApp from '@/components/web-studio/WebStudioApp';
import PaywallGuard from '@/components/subscription/PaywallGuard';

export default function WebStudioPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.profile?.role === 'parent' || user.role === 'parent') {
        router.push('/parent-dashboard');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center text-[#A9B4DA] font-body text-base">
        Loading Web Studio...
      </div>
    );
  }

  return (
    <PaywallGuard feature="web-studio">
      <WebStudioApp />
    </PaywallGuard>
  );
}
