'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '@/components/app-shell';
import { ArrowUpRight, BriefcaseBusiness, Check, Circle, LoaderCircle, Plus, Target } from 'lucide-react';

type Task = { id: string; title: string; description: string; area: string; status: 'todo' | 'in_progress' | 'done'; due_date: string | null };

export function CareerClient({ name }: { name: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<'career' | 'learning' | 'personal'>('career');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setBusy(true);
    try {
      const response = await fetch('/api/tasks', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not load career tasks.');
      setTasks(payload.tasks || []);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load tasks.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const response = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, area, due_date: dueDate || null }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not add task.');
      setTasks((current) => [payload.task, ...current]); setTitle(''); setDueDate('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not add task.'); }
    finally { setSaving(false); }
  }

  async function changeStatus(task: Task) {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    const response = await fetch('/api/tasks', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: task.id, status: nextStatus }) });
    const payload = await response.json();
    if (response.ok) setTasks((current) => current.map((item) => item.id === task.id ? payload.task : item));
    else setError(payload.error || 'Could not update task.');
  }

  const completed = tasks.filter((task) => task.status === 'done').length;
  const openTasks = tasks.filter((task) => task.status !== 'done');
  return (
    <AppShell name={name}>
      <div className="main-wrap max-w-4xl">
        <div className="mb-7"><p className="eyebrow">Career transformation</p><h1 className="page-title mt-2">Your next chapter starts here.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">A calm, measurable plan to move from Service Desk into a technical role without risking your current income.</p></div>
        <section className="relative overflow-hidden rounded-[26px] bg-[#173f30] p-6 text-white sm:p-8"><div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[26px] border-white/5"/><div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#d8efb7]">90-DAY MISSION</span><h2 className="mt-4 text-3xl font-extrabold tracking-[-.05em]">Service Desk Exit</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/70">Target: secure a suitable written offer by 4 March 2027. Actual joining depends on your notice period.</p></div><div className="rounded-2xl bg-white/10 p-4"><Target size={20} className="text-[#d8efb7]"/><p className="mt-2 text-2xl font-extrabold">04 MAR</p><p className="text-xs text-white/60">2027 target</p></div></div></section>
        <section className="mt-5 grid gap-3 sm:grid-cols-3"><div className="card p-4"><p className="text-xs text-[var(--muted)]">Open tasks</p><p className="mt-1 text-2xl font-extrabold">{openTasks.length}</p></div><div className="card p-4"><p className="text-xs text-[var(--muted)]">Completed tasks</p><p className="mt-1 text-2xl font-extrabold">{completed}</p></div><div className="card p-4"><p className="text-xs text-[var(--muted)]">Career tracks</p><p className="mt-1 text-base font-extrabold">Development + Implementation</p></div></section>
        <section className="mt-5 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <div className="card p-5 sm:p-6"><div className="flex items-center gap-2"><BriefcaseBusiness className="text-[var(--green)]" size={19}/><h2 className="font-extrabold">Add a career action</h2></div><form onSubmit={addTask} className="mt-4 space-y-3"><label className="block"><span className="field-label">Task</span><input className="field" required minLength={2} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Rewrite Full Stack resume"/></label><label className="block"><span className="field-label">Area</span><select className="field" value={area} onChange={(e) => setArea(e.target.value as any)}><option value="career">Career</option><option value="learning">Learning</option><option value="personal">Personal</option></select></label><label className="block"><span className="field-label">Due date (optional)</span><input className="field" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></label><button className="btn btn-primary w-full" disabled={saving}>{saving ? 'Adding…' : 'Add task'} <Plus size={16}/></button></form><p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">Start with a small number of high-impact actions. LifeOS should fit around your job, family and recovery time.</p></div>
          <div className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Your execution list</p><h2 className="mt-1 text-xl font-extrabold">Career actions</h2></div><span className="pill">{tasks.length} total</span></div>
            {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
            {busy ? <div className="flex items-center gap-2 py-8 text-sm text-[var(--muted)]"><LoaderCircle className="animate-spin" size={17}/> Loading tasks…</div> : tasks.length ? <div className="mt-4 space-y-2">{tasks.map((task) => <button type="button" key={task.id} onClick={() => changeStatus(task)} className="flex w-full items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-left transition hover:bg-[#f7faf6]"><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${task.status === 'done' ? 'border-[var(--green)] bg-[var(--green)] text-white' : 'border-[#cbd7cb] text-transparent'}`}>{task.status === 'done' ? <Check size={12}/> : <Circle size={10}/>}</span><span className="min-w-0 flex-1"><span className={`block text-sm font-bold ${task.status === 'done' ? 'text-[var(--muted)] line-through' : ''}`}>{task.title}</span><span className="mt-1 block text-[10px] capitalize text-[var(--muted)]">{task.area} {task.due_date ? `· Due ${task.due_date}` : ''}</span></span><ArrowUpRight size={15} className="text-[var(--muted)]"/></button>)}</div> : <div className="mt-5 rounded-xl bg-[#f5f8f3] p-5 text-center"><p className="font-bold">Your list is ready.</p><p className="mt-1 text-xs text-[var(--muted)]">Add your first action on the left.</p></div>}
          </div>
        </section>
        <section className="mt-5 card-soft p-5 sm:p-6"><h2 className="font-extrabold">The two tracks we’ll test</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white p-4"><p className="text-xs font-bold uppercase tracking-wider text-[var(--green)]">Track A · Product engineering</p><p className="mt-2 font-extrabold">Full Stack / Software Engineer</p><p className="mt-1 text-xs leading-5 text-[var(--muted)]">Next.js, React, TypeScript, APIs, PostgreSQL, authentication and real project walkthroughs.</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs font-bold uppercase tracking-wider text-[var(--green)]">Track B · SaaS delivery</p><p className="mt-2 font-extrabold">Technical Implementation / Solutions</p><p className="mt-1 text-xs leading-5 text-[var(--muted)]">API integrations, webhooks, SQL, troubleshooting, customer onboarding and go-live ownership.</p></div></div><p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">No resignation without a suitable written offer. We’ll review application and interview response before choosing the stronger track.</p></section>
      </div>
    </AppShell>
  );
}
