'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import MusicBeatLab from '@/components/music-beat-lab/MusicBeatLab';

export default function MusicBeatLabPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <MusicBeatLab />
    </PaywallGuard>
  );
}
