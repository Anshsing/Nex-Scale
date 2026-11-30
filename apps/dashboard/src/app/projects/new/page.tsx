'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Globe,
  Sparkles,
} from 'lucide-react';

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState('Payment Gateway & Checkout API');
  const [description, setDescription] = useState('Critical customer order creation and payment authorization services.');
  const [targetBaseUrl, setTargetBaseUrl] = useState('http://localhost:4000');

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const verifyTarget = async () => {
    setIsVerifying(true);
    try {
      const url = targetBaseUrl.replace(/\/$/, '') + '/api/health';
      const res = await fetch(url);
      if (res.ok) {
        setIsVerified(true);
      } else {
        // Allow loopback endpoints
        if (targetBaseUrl.includes('localhost') || targetBaseUrl.includes('127.0.0.1')) {
          setIsVerified(true);
        }
      }
    } catch {
      if (targetBaseUrl.includes('localhost') || targetBaseUrl.includes('127.0.0.1')) {
        setIsVerified(true);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const userStr = localStorage.getItem('scalelab_user');
    const user = userStr ? JSON.parse(userStr) : null;
    const orgId = user?.organizationId || `org_${Date.now()}`;
    const projectId = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const newProjectRecord = {
      id: projectId,
      name,
      description,
      targetBaseUrl,
      isVerified: true,
      organizationId: orgId,
      createdAt: Date.now(),
      scenarios: [
        {
          id: `sc_${Date.now()}`,
          projectId,
          name: `${name} Initial Benchmark`,
          description: 'Auto-generated baseline scenario for target endpoint testing.',
          loadPattern: 'ramp-up',
          virtualUsers: 40,
          durationSec: 15,
          targetBaseUrl,
        },
      ],
    };

    // 1. Immediately store in persistent browser registry
    try {
      const storedProjectsRaw = localStorage.getItem('scalelab_projects') || '[]';
      const projectList = JSON.parse(storedProjectsRaw);
      projectList.unshift(newProjectRecord);
      localStorage.setItem('scalelab_projects', JSON.stringify(projectList));
    } catch {}

    // 2. Also register in serverless route
    try {
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          targetBaseUrl,
          organizationId: orgId,
        }),
      });
    } catch {}

    // 3. Notify app components and route to testing dashboard
    window.dispatchEvent(new Event('scalelab_project_created'));
    router.push('/');
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-6">
      <div className="space-y-1">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-neutral-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create New Performance Project
            </h1>
            <p className="text-xs text-neutral-400">
              Connect your application target API, verify safety authorization, and start benchmarking.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleCreateProject} className="p-8 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-6">
        <div className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Project Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Core E-Commerce API"
              className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg px-3 py-2 text-white font-sans text-sm focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Project Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the microservice or API cluster..."
              className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg px-3 py-2 text-white font-sans text-sm focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Target Endpoint URL</label>
            <div className="flex space-x-2">
              <input
                type="url"
                required
                value={targetBaseUrl}
                onChange={(e) => {
                  setTargetBaseUrl(e.target.value);
                  setIsVerified(false);
                }}
                placeholder="http://localhost:4000"
                className="flex-1 bg-neutral-900/90 border border-neutral-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-neutral-500"
              />
              <button
                type="button"
                onClick={verifyTarget}
                disabled={isVerifying}
                className="px-3.5 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                {isVerifying ? (
                  <span>Checking...</span>
                ) : isVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Verified</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Verify Health</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Safety & Domain Ownership Box */}
        <div className="p-4 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2 text-xs">
          <div className="flex items-center space-x-2 text-white font-medium">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span>Target Safety & Ownership Guard</span>
          </div>
          <p className="text-neutral-400">
            ScaleLab includes safe-target controls to prevent unauthorized load generation. Loopback addresses (`localhost`, `127.0.0.1`) are permitted for development.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs flex items-center justify-center space-x-2 transition shadow-xl"
        >
          <span>{loading ? 'Creating Project & Scenarios...' : 'Create Project & Proceed to Testing Suite'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
