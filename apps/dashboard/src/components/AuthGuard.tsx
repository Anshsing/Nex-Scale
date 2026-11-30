'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowRight, Activity } from 'lucide-react';

const PUBLIC_ROUTES = ['/', '/login', '/register'];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if route is public
    const isPublic = PUBLIC_ROUTES.includes(pathname);
    if (isPublic) {
      setAuthorized(true);
      return;
    }

    // Check user in localStorage or cookies
    try {
      const userStr = localStorage.getItem('scalelab_user');
      const token = localStorage.getItem('scalelab_token');
      if (userStr && token) {
        setAuthorized(true);
      } else {
        setAuthorized(false);
        // Automatically redirect to /login
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      }
    } catch {
      setAuthorized(false);
      router.replace('/login');
    }
  }, [pathname, router]);

  // If still evaluating auth state, show minimalist technical loader
  if (authorized === null) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <div className="w-7 h-7 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono text-slate-500">Verifying session credentials...</span>
      </div>
    );
  }

  // If unauthenticated on a protected route, show access denied barrier
  if (!authorized) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">
            Authentication Required
          </h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You must be signed in to an active ScaleLab account to access this page.
          </p>
        </div>
        <div className="pt-2 flex justify-center space-x-3">
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs flex items-center space-x-2 transition shadow-lg shadow-sky-600/20"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 font-medium text-xs transition"
          >
            <span>Create Account</span>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
