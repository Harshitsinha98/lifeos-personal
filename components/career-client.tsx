'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '@/components/app-shell';
import { ArrowRight, BriefcaseBusiness, Check, Circle, LoaderCircle, Plus, Save, Target } from 'lucide-react';

type Task = { id: string; title: string; description: string; area: string; status: 'todo' | 'in_progress' | 'done'; due_date: string | null };
type CareerProfile = {
  career_enabled: boolean;
  current_job_role: string;
  target_roles: string[];
  target_exit_date: string | null;
  preferred_locations: string[];
  current_salary_inr: number | null;
  target_salary_inr: number | null;
  skills: string[];
};

const blankProfile: CareerProfile = {
  career_enabled: false, current_job_role: '', target_roles: [], target_exit_date: null,
  preferred_locations: [], current_salary_inr: null, target_salary_inr: null, skills: [],
};

function splitList(value: string) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

export function CareerClient({ name }: { name: string }) {
  const [profile, setProfile] = useState<CareerProfile>(blankProfile);
  const [targetsText, setTargetsText] = useState('');
  const [locationsText, setLocationsText] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<'career' | 'learning' | 'personal'>('career');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadTasks() {
    const response = await fetch('/api/tasks', { cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Could not load your tasks.');
    setTasks(payload.tasks || []);
  }

  async function load() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/career-profile', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not load career preferences.');
      const current = { ...blankProfile, ...(payload.profile || {}) } as CareerProfile;
      setProfile(current);
      setTargetsText((current.target_roles || []).join(', '));
      setLocationsText((current.preferred_locations || []).join(', '));
      setSkillsText((current.skills || []).join(', '));
      if (current.career_enabled) await loadTasks();
      else setTasks([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load career planner.');
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { void load(); }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSavingProfile(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/career-profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          target_roles: splitList(targetsText),
          preferred_locations: splitList(locationsText),
          skills: splitList(skillsText),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save career preferences.');
      setProfile(payload.profile);
      setNotice(payload.profile.career_enabled ? 'Your career planner is saved and private to this account.' : 'Career planner disabled. Your own preferences remain saved privately.');
      if (payload.profile.career_enabled) await loadTasks();
      else setTasks([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save career preferences.');
    } finally { setSavingProfile(false); }
  }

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
        <div className="mb-7"><p className="eyebrow">Personal goals</p><h1 className="page-title mt-2">Your career, your direction.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Career planning is optional in LifeOS. Each account has its own goals, preferences and task list—nothing is copied from another member.</p></div>
        {error && <div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mb-4 rounded-xl bg-[#edf7e9] p-3 text-sm text-[var(--green)]">{notice}</div>}
        {busy ? <div className="card flex items-center gap-2 p-6 text-sm text-[var(--muted)]"><LoaderCircle className="animate-spin" size={17}/> Loading your private career settings…</div> : <>
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ec] text-[var(--green)]"><BriefcaseBusiness size={20}/></span><div><h2 className="font-extrabold">Your career preferences</h2><p className="text-xs text-[var(--muted)]">Only used for this signed-in account</p></div></div>
            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <label className="flex items-start gap-3 rounded-xl bg-[#f4f8f2] p-4"><input type="checkbox" checked={profile.career_enabled} onChange={(e) => setProfile((current) => ({ ...current, career_enabled: e.target.checked }))} className="mt-1 accent-[#236b4b]"/><span><span className="block text-sm font-bold">Enable my personal career planner</span><span className="mt-1 block text-xs leading-5 text-[var(--muted)]">Turn this on only if you want LifeOS to track your career goals and tasks. You can switch it off any time.</span></span></label>
              <div className="form-grid">
                <label className="span-2"><span className="field-label">Current role (optional)</span><input className="field" maxLength={120} value={profile.current_job_role} onChange={(e) => setProfile((current) => ({ ...current, current_job_role: e.target.value }))} placeholder="e.g. Software Engineer, Homemaker, Student"/></label>
                <label className="span-2"><span className="field-label">Target role or goal(s), comma-separated</span><input className="field" value={targetsText} onChange={(e) => setTargetsText(e.target.value)} placeholder="e.g. Product Manager, Data Analyst"/></label>
                <label className="span-2"><span className="field-label">Preferred locations (optional)</span><input className="field" value={locationsText} onChange={(e) => setLocationsText(e.target.value)} placeholder="e.g. Remote, Noida, Bengaluru"/></label>
                <label className="span-2"><span className="field-label">Skills or interests (optional)</span><input className="field" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="e.g. Excel, communication, React"/></label>
                <label><span className="field-label">Target date (optional)</span><input className="field" type="date" value={profile.target_exit_date || ''} onChange={(e) => setProfile((current) => ({ ...current, target_exit_date: e.target.value || null }))}/></label>
              </div>
              <button className="btn btn-primary w-full" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save my career preferences'} <Save size={16}/></button>
            </form>
          </section>

          {profile.career_enabled && <>
            <section className="mt-5 rounded-[26px] bg-[#173f30] p-6 text-white sm:p-8">
              <div className="flex items-center gap-3"><Target className="text-[#d8efb7]" size={22}/><p className="text-xs font-bold uppercase tracking-[.15em] text-[#d8efb7]">Your personal mission</p></div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-[-.04em]">{profile.current_job_role || 'Current role not set'} <span className="text-[#cde7b9]">→</span> {profile.target_roles.length ? profile.target_roles.join(' / ') : 'Choose your next goal'}</h2>
              <p className="mt-2 text-sm leading-6 text-white/70">{profile.target_exit_date ? `Target date: ${new Date(profile.target_exit_date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'No target date set. You can add or change it whenever you are ready.'} Your plan is stored separately from other LifeOS accounts.</p>
            </section>
            <section className="mt-5 grid gap-3 sm:grid-cols-3"><div className="card p-4"><p className="text-xs text-[var(--muted)]">Open tasks</p><p className="mt-1 text-2xl font-extrabold">{openTasks.length}</p></div><div className="card p-4"><p className="text-xs text-[var(--muted)]">Completed tasks</p><p className="mt-1 text-2xl font-extrabold">{completed}</p></div><div className="card p-4"><p className="text-xs text-[var(--muted)]">Target tracks</p><p className="mt-1 text-base font-extrabold">{profile.target_roles.length || 'Not set'}</p></div></section>
            <section className="mt-5 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
              <div className="card p-5 sm:p-6"><div className="flex items-center gap-2"><BriefcaseBusiness className="text-[var(--green)]" size={19}/><h2 className="font-extrabold">Add a career action</h2></div><form onSubmit={addTask} className="mt-4 space-y-3"><label className="block"><span className="field-label">Task</span><input className="field" required minLength={2} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Complete a course or prepare a portfolio"/></label><label className="block"><span className="field-label">Area</span><select className="field" value={area} onChange={(e) => setArea(e.target.value as any)}><option value="career">Career</option><option value="learning">Learning</option><option value="personal">Personal</option></select></label><label className="block"><span className="field-label">Due date (optional)</span><input className="field" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></label><button className="btn btn-primary w-full" disabled={saving}>{saving ? 'Adding…' : 'Add task'} <Plus size={16}/></button></form></div>
              <div className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Your execution list</p><h2 className="mt-1 text-xl font-extrabold">Your actions</h2></div><span className="pill">{tasks.length} total</span></div>
                {busy ? <div className="flex items-center gap-2 py-8 text-sm text-[var(--muted)]"><LoaderCircle className="animate-spin" size={17}/> Loading tasks…</div> : tasks.length ? <div className="mt-4 space-y-2">{tasks.map((task) => <button type="button" key={task.id} onClick={() => changeStatus(task)} className="flex w-full items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-left transition hover:bg-[#f7faf6]"><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${task.status === 'done' ? 'border-[var(--green)] bg-[var(--green)] text-white' : 'border-[#cbd7cb] text-transparent'}`}>{task.status === 'done' ? <Check size={12}/> : <Circle size={10}/>}</span><span className="min-w-0 flex-1"><span className={`block text-sm font-bold ${task.status === 'done' ? 'text-[var(--muted)] line-through' : ''}`}>{task.title}</span><span className="mt-1 block text-[10px] capitalize text-[var(--muted)]">{task.area} {task.due_date ? `· Due ${task.due_date}` : ''}</span></span><ArrowRight size={15} className="text-[var(--muted)]"/></button>)}</div> : <div className="mt-5 rounded-xl bg-[#f5f8f3] p-5 text-center"><p className="font-bold">Your list is ready.</p><p className="mt-1 text-xs text-[var(--muted)]">Add your first personal career action.</p></div>}
              </div>
            </section>
          </>}
        </>}
      </div>
    </AppShell>
  );
}
