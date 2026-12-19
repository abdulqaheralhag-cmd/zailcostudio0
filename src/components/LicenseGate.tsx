import React, { useCallback, useEffect, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { ActivationScreen } from './ActivationScreen';
import { evaluateLicenseStatus, LicenseStatus } from '../license/licenseManager';

interface LicenseGateProps {
  children: React.ReactNode;
}

export const LicenseGate: React.FC<LicenseGateProps> = ({ children }) => {
  const [status, setStatus] = useState<LicenseStatus | null>(null);

  const checkLicense = useCallback(async () => {
    const next = await evaluateLicenseStatus();
    setStatus(next);
  }, []);

  useEffect(() => {
    void checkLicense();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkLicense();
      }
    };
    const handleFocus = () => {
      void checkLicense();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    let appStateListener: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          void checkLicense();
        }
      }).then((handle) => {
        appStateListener = handle;
      });
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      if (appStateListener) {
        void appStateListener.remove();
      }
    };
  }, [checkLicense]);

  if (!status) {
    return (
      <div
        dir="rtl"
        className="fixed inset-0 flex items-center justify-center bg-[#F5F7F5] dark:bg-[#101412] text-[#1E2421] dark:text-[#E8EFEA]"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#1B7F3A]/20 border-t-[#1B7F3A]" />
          <p className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
            جاري التحقق من حالة التطبيق...
          </p>
        </div>
      </div>
    );
  }

  if (!status.allowed) {
    return (
      <ActivationScreen
        status={status}
        onActivated={(nextStatus) => setStatus(nextStatus)}
        onRecheck={checkLicense}
      />
    );
  }

  return <>{children}</>;
};
