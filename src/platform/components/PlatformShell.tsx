import React from 'react';
import { Footer } from '../../components/layout/Footer';
import { TopNav } from '../../components/layout/TopNav';
import {
  MobileBottomNav,
  OfflineIndicator,
} from '../../components/pwa/PWAControls';
import type { PlatformSection } from '../../types/navigation';

interface PlatformShellProps {
  activeSection: PlatformSection;
  onNavigate: (section: PlatformSection) => void;
  children: React.ReactNode;
}

export function PlatformShell({
  activeSection,
  onNavigate,
  children,
}: PlatformShellProps) {
  return (
    <div className="luxury-canvas flex min-h-screen flex-col overflow-x-hidden text-slate-900 transition-colors duration-200 dark:text-[#FFFFFF]">
      <OfflineIndicator />
      <TopNav activeSection={activeSection} onNavigate={onNavigate} />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <Footer onNavigate={onNavigate} />
      <MobileBottomNav activeSection={activeSection} onNavigate={onNavigate} />
    </div>
  );
}
