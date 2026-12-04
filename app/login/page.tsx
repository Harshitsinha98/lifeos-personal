'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowRight, HeartPulse, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const supabase = createClient();
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` } });
        if (error) throw error;
        if (!data.session) {
          setMessage('Account created. Check your email to confirm your address, then sign in.');
        } else {
          router.push('/onboarding');
          router.refresh();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/');
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-[var(--line)] bg-white shadow-[var(--shadow)] md:grid-cols-[1fr_.9fr]">
        <section className="flex flex-col justify-between bg-[#173f30] p-7 text-white sm:p-10">
          <div className="flex items-center gap-3 text-lg font-extrabold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#d8efb7] text-[#173f30]">L</span> LifeOS</div>
          <div className="my-14">
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><HeartPulse size={27}/></div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#c8e6b2]">A little better, every day</p>
            <h1 className="max-w-md text-4xl font-extrabold leading-[1.05] tracking-[-.06em] sm:text-5xl">Your health and career, in one place.</h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/70">Build sustainable routines, understand your nutrition, track your workouts and keep your career moving forward.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-white/70"><ShieldCheck size={15}/> Private personal workspace · Supabase-protected data</div>
        </section>
        <section className="p-7 sm:p-10">
          <p className="eyebrow">Welcome to your next chapter</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-[-.05em]">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Use your private account to keep your progress synced across devices.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block"><span className="field-label">Email address</span><input className="field" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"/></label>
            <label className="block"><span className="field-label">Password</span><input className="field" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
            {message && <div role="status" className="rounded-xl bg-[#fff7e8] p-3 text-sm text-[#79521c]">{message}</div>}
            <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
          </form>
          <p className="mt-6 text-center text-sm text-[var(--muted)]">{mode === 'signup' ? 'Already have an account?' : 'New to LifeOS?'} <button type="button" className="font-bold text-[var(--green)]" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); }}>{mode === 'signup' ? 'Sign in' : 'Create account'}</button></p>
          <p className="mt-8 text-xs leading-5 text-[var(--muted)]">LifeOS provides wellness education and tracking, not medical diagnosis or treatment. Keep your account password private.</p>
        </section>
      </div>
    </main>
  );
}
