'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import SpyDecoder from '@/components/spy-decoder/SpyDecoder';

export default function SpyDecoderPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <SpyDecoder />
    </PaywallGuard>
  );
}
