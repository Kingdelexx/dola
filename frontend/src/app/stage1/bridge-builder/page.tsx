'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import BridgeBuilder from '@/components/bridge-builder/BridgeBuilder';

export default function BridgeBuilderPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <BridgeBuilder />
    </PaywallGuard>
  );
}
