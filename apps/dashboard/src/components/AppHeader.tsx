'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Activity, Layers, Cpu, ShieldCheck, LogOut, User, Plus } from 'lucide-react';

export default function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);

  const checkUser = () => {
    try {
      const u = localStorage.getItem('scalelab_user');
      setCurrentUser(u ? JSON.parse(u) : null);
    } catch {
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    checkUser();

    // Listen to cross-tab storage changes and custom in-tab auth updates
    window.addEventListener('storage', checkUser);
    window.addEventListener('scalelab_auth_change', checkUser);

    // Also poll every 800ms as a robust fallback for client-side routing transitions
    const interval = setInterval(checkUser, 800);

    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('scalelab_auth_change', checkUser);
      clearInterval(interval);
    };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('scalelab_user');
    localStorage.removeItem('scalelab_token');
    setCurrentUser(null);
    window.dispatchEvent(new Event('scalelab_auth_change'));
    router.push('/');
    window.location.reload();
  };

  return (
    <header className="border-b border-neutral-900 bg-black/60 backdrop-blur-xl sticky top-0 z-50 transition duration-300">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white group-hover:scale-105 transition shadow-lg shadow-white/5">
            <Activity className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-lg tracking-wider text-white font-mono">
            SCALE<span className="text-neutral-400">LAB</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-900 text-neutral-300 border border-neutral-800 ml-2 font-mono">
            3D ARCH
          </span>
        </Link>

        {/* Center Navigation Links (Visible when logged in) */}
        {currentUser ? (
          <div className="hidden md:flex items-center space-x-6 text-xs font-mono">
            <Link
              href="/"
              className={`transition flex items-center space-x-1.5 ${
                pathname === '/' ? 'text-white font-semibold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Testing Suite</span>
            </Link>
            <Link
              href="/scenarios/new"
              className={`transition flex items-center space-x-1.5 ${
                pathname === '/scenarios/new' ? 'text-white font-semibold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Scenario Designer</span>
            </Link>
            <Link
              href="/traces"
              className={`transition flex items-center space-x-1.5 ${
                pathname === '/traces' ? 'text-white font-semibold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Trace Waterfall</span>
            </Link>
            <Link
              href="/cicd"
              className={`transition flex items-center space-x-1.5 ${
                pathname === '/cicd' ? 'text-white font-semibold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CI/CD Gates</span>
            </Link>
          </div>
        ) : (
          <div className="text-xs text-neutral-500 hidden sm:block font-mono tracking-wider">
            PERFORMANCE ENGINEERING · DISTRIBUTED TELEMETRY
          </div>
        )}

        {/* Right Auth & Actions */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          {currentUser ? (
            <>
              <Link
                href="/projects/new"
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold flex items-center space-x-1.5 transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Project</span>
              </Link>
              <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300">
                <User className="w-3.5 h-3.5" />
                <span className="font-medium max-w-[120px] truncate">{currentUser.name}</span>
              </div>
              <button
                onClick={handleLogout}
                title="Log Out"
                className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-neutral-400 hover:text-white transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold transition shadow-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
