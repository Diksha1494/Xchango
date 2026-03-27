'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ReelsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/studygram');
  }, [router]);

  return null;
}
