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

  async function signInWithGoogle() {
    setBusy(true);
    setMessage('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google sign-in could not be started. Please try again.');
      setBusy(false);
    }
  }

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

          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={busy}
            className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-[#d9ded9] bg-white px-4 py-3 text-sm font-semibold text-[#202820] shadow-sm transition hover:bg-[#f8faf8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
              <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/>
              <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.3A20 20 0 0 0 24 44Z"/>
              <path fill="#4CAF50" d="M12.8 27.7a12 12 0 0 1 0-7.4V15H5.9a20 20 0 0 0 0 18Z"/>
              <path fill="#1976D2" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.3c1.6-4.7 6-8.2 11.2-8.2Z"/>
            </svg>
            {busy ? 'Please wait…' : 'Continue with Google'}
          </button>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--line)]" />
            <span className="text-xs font-medium text-[var(--muted)]">OR CONTINUE WITH EMAIL</span>
            <span className="h-px flex-1 bg-[var(--line)]" />
          </div>

          <form onSubmit={submit} className="space-y-4">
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
