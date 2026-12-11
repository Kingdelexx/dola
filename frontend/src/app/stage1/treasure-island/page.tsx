'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import TreasureIslandQuest from '@/components/treasure-island/TreasureIslandQuest';

export default function TreasureIslandPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <TreasureIslandQuest />
    </PaywallGuard>
  );
}
