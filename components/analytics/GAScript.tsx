'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GoogleAnalytics } from '@next/third-parties/google';

export function GAScript({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const internalParam = searchParams.get('internal');
      if (internalParam === '1') {
        localStorage.setItem('glowqr_internal', '1');
      } else if (internalParam === '0') {
        localStorage.removeItem('glowqr_internal');
      }
    } catch {
      // Ignore storage or URL parsing errors
    }

    const hostname = window.location.hostname;
    const isProdHost = hostname === 'www.glowqr.com' || hostname === 'glowqr.com';
    const currentPath = pathname || window.location.pathname;
    const isAdmin = currentPath.startsWith('/admin');

    let isInternal = false;
    try {
      isInternal = localStorage.getItem('glowqr_internal') === '1';
    } catch {
      isInternal = false;
    }

    setShouldLoad(isProdHost && !isAdmin && !isInternal);
  }, [pathname]);

  if (!shouldLoad) return null;

  return <GoogleAnalytics gaId={gaId} />;
}
