'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Layers, Cpu, ShieldCheck, LogOut, User, Plus } from 'lucide-react';

export default function AppHeader() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = () => {
      try {
        const u = localStorage.getItem('scalelab_user');
        setCurrentUser(u ? JSON.parse(u) : null);
      } catch {}
    };
    checkUser();
    window.addEventListener('storage', checkUser);
    return () => window.removeEventListener('storage', checkUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('scalelab_user');
    localStorage.removeItem('scalelab_token');
    setCurrentUser(null);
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
            <Link href="/" className="text-neutral-400 hover:text-white transition flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>Testing Suite</span>
            </Link>
            <Link href="/scenarios/new" className="text-neutral-400 hover:text-white transition flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Scenario Designer</span>
            </Link>
            <Link href="/traces" className="text-neutral-400 hover:text-white transition flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5" />
              <span>Trace Waterfall</span>
            </Link>
            <Link href="/cicd" className="text-neutral-400 hover:text-white transition flex items-center space-x-1.5">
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
                <span className="font-medium max-w-[100px] truncate">{currentUser.name}</span>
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
                className="px-4 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold transition shadow-md shadow-white/10"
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
