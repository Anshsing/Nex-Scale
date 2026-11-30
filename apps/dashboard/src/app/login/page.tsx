'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Activity, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanEmail = email.toLowerCase().trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      setLoading(false);
      return;
    }

    try {
      // 1. First try the dashboard's Next.js serverless route
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('scalelab_user', JSON.stringify(data.user));
        localStorage.setItem('scalelab_token', data.token);
        window.dispatchEvent(new Event('scalelab_auth_change'));
        router.push(redirectTarget);
        return;
      }

      // If server returned an error (e.g. 401 or 404), parse it
      const data = await res.json().catch(() => null);
      if (data?.error) {
        // Also check client-side registry stored during registration in browser
        const storedUsersRaw = localStorage.getItem('scalelab_registered_users');
        if (storedUsersRaw) {
          try {
            const registry = JSON.parse(storedUsersRaw);
            const localUser = registry[cleanEmail];
            if (localUser) {
              if (localUser.password === password) {
                const sessionUser = {
                  id: localUser.id,
                  name: localUser.name,
                  email: localUser.email,
                  organizationId: localUser.organizationId,
                };
                localStorage.setItem('scalelab_user', JSON.stringify(sessionUser));
                localStorage.setItem('scalelab_token', `token_${localUser.id}`);
                window.dispatchEvent(new Event('scalelab_auth_change'));
                router.push(redirectTarget);
                return;
              } else {
                setError('Incorrect password. Please verify your credentials.');
                setLoading(false);
                return;
              }
            }
          } catch {}
        }

        setError(data.error);
        setLoading(false);
        return;
      }

      throw new Error('Login failed');
    } catch {
      // 2. Strict Client Registry Check (when offline or deployed across serverless regions)
      const storedUsersRaw = localStorage.getItem('scalelab_registered_users');
      if (storedUsersRaw) {
        try {
          const registry = JSON.parse(storedUsersRaw);
          const localUser = registry[cleanEmail];
          if (localUser) {
            if (localUser.password === password) {
              const sessionUser = {
                id: localUser.id,
                name: localUser.name,
                email: localUser.email,
                organizationId: localUser.organizationId,
              };
              localStorage.setItem('scalelab_user', JSON.stringify(sessionUser));
              localStorage.setItem('scalelab_token', `token_${localUser.id}`);
              window.dispatchEvent(new Event('scalelab_auth_change'));
              router.push(redirectTarget);
              return;
            } else {
              setError('Incorrect password. Please verify your credentials.');
              setLoading(false);
              return;
            }
          }
        } catch {}
      }

      setError('No account found with this email. Please create an account first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md p-8 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200 mx-auto">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Sign in to ScaleLab
          </h1>
          <p className="text-xs text-neutral-400">
            Access your performance benchmarks and optimization test scenarios.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Work Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-neutral-500 font-sans text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-neutral-500 font-sans text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs flex items-center justify-center space-x-2 transition shadow-lg mt-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-neutral-800/80">
          <p className="text-xs text-neutral-400">
            Don&apos;t have an account yet?{' '}
            <Link href="/register" className="text-white hover:underline font-mono font-bold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center text-xs text-neutral-500 py-16">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
