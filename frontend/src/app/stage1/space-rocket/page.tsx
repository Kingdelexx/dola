'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import SpaceRocketBuilder from '@/components/space-rocket/SpaceRocketBuilder';

export default function SpaceRocketPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <SpaceRocketBuilder />
    </PaywallGuard>
  );
}
