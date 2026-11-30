'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, ArrowRight, Lock, Mail, User, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    if (!cleanName || cleanName.length < 2) {
      setError('Please provide a name with at least 2 characters.');
      setLoading(false);
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Please provide a valid work email address.');
      setLoading(false);
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    // Prepare new user profile
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const organizationId = `org_${Date.now()}`;
    const newUserRecord = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      password: password,
      organizationId,
      createdAt: Date.now(),
    };

    // 1. Store registered user in persistent client-side registry
    try {
      const storedRaw = localStorage.getItem('scalelab_registered_users') || '{}';
      const registry = JSON.parse(storedRaw);

      if (registry[cleanEmail]) {
        setError('An account with this email already exists. Please sign in instead.');
        setLoading(false);
        return;
      }

      registry[cleanEmail] = newUserRecord;
      localStorage.setItem('scalelab_registered_users', JSON.stringify(registry));
    } catch {}

    // 2. Also register with serverless backend API
    try {
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password }),
      });
    } catch {}

    // 3. Set active authenticated session
    const sessionUser = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      organizationId,
    };
    localStorage.setItem('scalelab_user', JSON.stringify(sessionUser));
    localStorage.setItem('scalelab_token', `token_${userId}`);
    window.dispatchEvent(new Event('scalelab_auth_change'));

    // Route to Create New Project onboarding
    router.push('/projects/new');
    setLoading(false);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md p-8 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200 mx-auto">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Create your ScaleLab Account
          </h1>
          <p className="text-xs text-neutral-400">
            Start benchmarking APIs, detecting bottlenecks, and optimizing your architectures.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Developer"
                className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-neutral-500 font-sans text-sm"
              />
            </div>
          </div>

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-neutral-500 font-sans text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs flex items-center justify-center space-x-2 transition shadow-lg mt-2"
          >
            <span>{loading ? 'Creating Account...' : 'Register Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-neutral-800/80">
          <p className="text-xs text-neutral-400">
            Already have an account?{' '}
            <Link href="/login" className="text-white hover:underline font-mono font-bold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
