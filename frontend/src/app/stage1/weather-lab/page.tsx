'use client';

import React from 'react';
import PaywallGuard from '@/components/subscription/PaywallGuard';
import WeatherLab from '@/components/weather-lab/WeatherLab';

export default function WeatherLabPage() {
  return (
    <PaywallGuard feature="stage1_games">
      <WeatherLab />
    </PaywallGuard>
  );
}
