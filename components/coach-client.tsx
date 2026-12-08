'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '@/components/app-shell';
import { Bot, HeartPulse, LoaderCircle, Send, ShieldCheck, UserRound } from 'lucide-react';

type Message = { role: 'assistant' | 'user'; content: string };

export function CoachClient({ name }: { name: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `Hey ${name.split(' ')[0]}! Main LifeOS hoon. Hum health, nutrition, workout routine, habits aur aapke apne career goals par kaam kar sakte hain. Aaj kis cheez par focus karna hai?` },
  ]);
  const [input, setInput] = useState('');
  const [includeHealth, setIncludeHealth] = useState(false);
  const [includeCareer, setIncludeCareer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy) return;
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setInput(''); setBusy(true); setError('');
    try {
      const response = await fetch('/api/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [...messages.slice(-9), { role: 'user', content: message }], include_health_profile: includeHealth, include_career_profile: includeCareer }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not get a response.');
      setMessages((current) => [...current, { role: 'assistant', content: payload.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not contact LifeOS.');
      setMessages((current) => [...current, { role: 'assistant', content: 'I could not complete that response. Please check the API setup or try again.' }]);
    } finally { setBusy(false); }
  }

  return (
    <AppShell name={name}>
      <div className="main-wrap max-w-3xl">
        <div className="mb-6"><p className="eyebrow">Your personal AI companion</p><h1 className="page-title mt-2">Talk to LifeOS.</h1><p className="mt-3 text-sm leading-6 text-[var(--muted)]">One place for fitness, nutrition, habits and career decisions. Ask one clear question at a time.</p></div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line)] p-4 sm:p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4e7] text-[var(--green)]"><Bot size={21}/></span><div><p className="font-extrabold">LifeOS Coach</p><p className="text-[11px] text-[var(--muted)]">Health · Fitness · Career</p></div></div><span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-[#55a56c]"/> Ready</span></div>
          <div className="max-h-[52dvh] min-h-[300px] space-y-4 overflow-y-auto bg-[#fafcf9] p-4 sm:p-5" aria-live="polite">
            {messages.map((message, index) => <div key={index} className={`flex gap-2.5 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${message.role === 'assistant' ? 'bg-[#eaf4e7] text-[var(--green)]' : 'bg-[#eaf0f8] text-[#46658e]'}`}>{message.role === 'assistant' ? <Bot size={15}/> : <UserRound size={15}/>}</span><div className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'assistant' ? 'rounded-tl-md bg-white text-[var(--ink)] shadow-sm' : 'rounded-tr-md bg-[#e8f1e5] text-[#173f30]'}`}>{message.content}</div></div>)}
            {busy && <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"><LoaderCircle size={15} className="animate-spin"/> LifeOS is thinking…</div>}
          </div>
          <div className="border-t border-[var(--line)] p-4 sm:p-5">
            <label className="mb-3 flex items-start gap-2 rounded-xl bg-[#f1f6ef] p-3"><input type="checkbox" checked={includeHealth} onChange={(e) => setIncludeHealth(e.target.checked)} className="mt-0.5 accent-[#236b4b]"/><span><span className="flex items-center gap-1 text-xs font-bold"><HeartPulse size={13}/> Include my saved health context</span><span className="mt-1 block text-[11px] leading-5 text-[var(--muted)]">When enabled, your basic profile, reported conditions and latest measured vitals are sent to OpenAI with your message for more personalised guidance. Off by default.</span></span></label>
            <label className="mb-3 flex items-start gap-2 rounded-xl bg-[#f1f6ef] p-3"><input type="checkbox" checked={includeCareer} onChange={(e) => setIncludeCareer(e.target.checked)} className="mt-0.5 accent-[#236b4b]"/><span><span className="block text-xs font-bold">Include my saved career preferences</span><span className="mt-1 block text-[11px] leading-5 text-[var(--muted)]">Only your own career profile is included, and only while this option is enabled.</span></span></label>
            <form onSubmit={send} className="flex items-end gap-2"><textarea className="field min-h-[48px] max-h-32 resize-y" rows={2} maxLength={2000} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your workout, meals, routine or career…"/><button className="btn btn-primary h-12 w-12 shrink-0 !p-0" disabled={busy || input.trim().length < 2} aria-label="Send message"><Send size={17}/></button></form>
            {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-[var(--muted)]"><ShieldCheck size={12} className="mt-0.5 shrink-0"/> Chat history stays in this browser session only. LifeOS does not save these messages in Supabase. This is general wellness support, not medical diagnosis or treatment.</p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
