'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, ArrowRight, BriefcaseBusiness, Camera, Check, Dumbbell, Flame, HeartPulse, Moon, Plus, Salad, Sparkles, Target, Utensils, Weight } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { estimateEnergy } from '@/lib/health';

type DashboardData = {
  date: string;
  profile: any;
  foodLogs: any[];
  calories: { min: number; max: number };
  latestVitals: any;
  careerTasks: any[];
  careerProfile: any | null;
};

export function Dashboard({ name }: { name: string }) {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const firstName = name.split(' ')[0];

  async function load() {
    setBusy(true);
    try {
      const response = await fetch('/api/dashboard', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not load dashboard.');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const energy = useMemo(() => {
    if (!data?.profile) return null;
    return estimateEnergy({
      age: data.profile.age,
      sex: data.profile.sex,
      height_cm: Number(data.profile.height_cm),
      current_weight_kg: Number(data.profile.current_weight_kg),
      activity_level: data.profile.activity_level,
      fitness_goal: data.profile.fitness_goal,
      target_weight_kg: data.profile.target_weight_kg,
      medical_conditions: data.profile.medical_conditions,
    });
  }, [data]);

  const caloriesRange = data ? `${data.calories.min.toLocaleString('en-IN')}–${data.calories.max.toLocaleString('en-IN')}` : '—';
  const tasksDone = data?.careerTasks?.filter((task) => task.status === 'done').length ?? 0;

  return (
    <AppShell name={name}>
      <div className="main-wrap">
        <section className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Your daily reset</p>
            <h1 className="page-title mt-2">Good to see you, {firstName}.</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">Small steps across nutrition, movement and recovery add up. Career planning is optional and belongs to each account.</p>
          </div>
          <span className="pill w-fit"><Sparkles size={13}/> {String(data?.profile?.fitness_goal || "Your wellness plan").replaceAll("_", " ")} · {String(data?.profile?.workout_access || "access not set").replaceAll("_", " ")}</span>
        </section>

        {error && <div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <section className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
          <div className="relative overflow-hidden rounded-[26px] bg-[#173f30] p-6 text-white shadow-[var(--shadow)] sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5"/>
            <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full bg-[#b6d89b]/10 blur-2xl"/>
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#cde7b9]">Today · {data?.date || 'Your plan'}</p>
              <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight tracking-[-.05em] sm:text-4xl">Build a stronger body. Build a better life.</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Use your daily food plan, record movement and review your progress. Recommendations are based on this account’s own health profile.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/nutrition" className="btn bg-[#d8efb7] text-[#173f30]"> <Camera size={16}/> Scan a meal</Link>
                <Link href="/coach" className="btn border border-white/20 bg-white/10 text-white"><Sparkles size={16}/> Ask LifeOS</Link>
                <Link href="/onboarding" className="btn border border-white/20 bg-white/10 text-white">Update baseline <ArrowRight size={16}/></Link>
              </div>
            </div>
          </div>
          <div className="card flex flex-col justify-between p-5 sm:p-6">
            <div><div className="flex items-center justify-between"><p className="font-extrabold">Your baseline</p><span className="pill">Profile</span></div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div><p className="text-xs text-[var(--muted)]">Current weight</p><p className="mt-1 text-2xl font-extrabold">{data?.profile ? `${Number(data.profile.current_weight_kg).toFixed(1)} kg` : '—'}</p></div>
                <div><p className="text-xs text-[var(--muted)]">Height</p><p className="mt-1 text-2xl font-extrabold">{data?.profile ? `${Number(data.profile.height_cm).toFixed(0)} cm` : '—'}</p></div>
              </div>
            </div>
            <Link href="/onboarding" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--green)]">Review health profile <ArrowRight size={15}/></Link>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={<Flame size={18}/>} label="Calories logged" value={data ? caloriesRange : busy ? '…' : '0'} suffix="kcal" tone="amber" detail="Estimate range today"/>
          <StatCard icon={<Weight size={18}/>} label="Latest weight" value={data?.latestVitals?.weight_kg ? Number(data.latestVitals.weight_kg).toFixed(1) : data?.profile ? Number(data.profile.current_weight_kg).toFixed(1) : '—'} suffix="kg" tone="green" detail="Update after measuring"/>
          <StatCard icon={<Moon size={18}/>} label="Sleep" value={data?.latestVitals?.sleep_hours ?? '—'} suffix="hrs" tone="purple" detail="Last recorded"/>
          <StatCard icon={<BriefcaseBusiness size={18}/>} label="Career planner" value={data?.careerProfile ? (data.careerTasks?.length ?? 0) : "Off"} suffix={data?.careerProfile ? "open" : ""} tone="blue" detail={data?.careerProfile ? `${tasksDone} completed in list` : "Enable only if useful"}/>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between"><div><p className="eyebrow">Nutrition</p><h3 className="mt-1 text-xl font-extrabold">Today’s food log</h3></div><Link href="/nutrition" className="btn btn-secondary !px-3 !py-2 text-xs"><Plus size={14}/> Add meal</Link></div>
            <div className="mt-5">
              {data?.foodLogs?.length ? <div className="space-y-3">{data.foodLogs.slice(0, 3).map((food) => <div key={food.id} className="flex items-center justify-between border-b border-[var(--line)] pb-3 last:border-0"><div><p className="text-sm font-bold">{food.meal_name}</p><p className="mt-1 text-xs capitalize text-[var(--muted)]">{food.meal_type}</p></div><p className="text-sm font-extrabold">{food.calories_min}–{food.calories_max} kcal</p></div>)}</div> : <div className="rounded-2xl bg-[#f5f8f3] p-5 text-center"><Salad className="mx-auto text-[var(--green)]" size={24}/><p className="mt-2 text-sm font-bold">Your food log starts here</p><p className="mt-1 text-xs text-[var(--muted)]">Upload a meal photo and confirm the estimate.</p><Link href="/nutrition" className="mt-3 inline-flex text-sm font-bold text-[var(--green)]">Scan first meal <ArrowRight size={14} className="ml-1"/></Link></div>}
            </div>
          </div>
          <div className="card p-5 sm:p-6">
  <div className="flex items-center justify-between"><div><p className="eyebrow">Personal goals</p><h3 className="mt-1 text-xl font-extrabold">{data?.careerProfile ? "Your career plan" : "Career planner"}</h3></div><span className="pill">{data?.careerProfile ? "Enabled" : "Optional"}</span></div>
  {data?.careerProfile ? <>
    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{data.careerProfile.current_job_role || "Current role not set"} → {(data.careerProfile.target_roles || []).join(" / ") || "Target not set"}</p>
    {data.careerProfile.target_exit_date && <p className="mt-1 text-xs text-[var(--muted)]">Target date: {data.careerProfile.target_exit_date}</p>}
    <div className="mt-4 space-y-2">
      {(data?.careerTasks ?? []).slice(0, 3).map((task) => <div key={task.id} className="flex items-start gap-2 rounded-xl bg-[#f5f8f3] p-3"><span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-white text-[var(--green)]"><Check size={12}/></span><div><p className="text-sm font-semibold">{task.title}</p><p className="mt-1 text-[11px] capitalize text-[var(--muted)]">{task.area.replace("_", " ")} · {task.status}</p></div></div>)}
      {!data?.careerTasks?.length && <p className="rounded-xl bg-[#f5f8f3] p-4 text-xs text-[var(--muted)]">No open actions. Add your next step when ready.</p>}
    </div>
  </> : <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Your account has its own private goals. There is no career profile enabled yet—set one up only if you want to use this section.</p>}
  <Link href="/career" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--green)]">{data?.careerProfile ? "Manage my career plan" : "Set up my goals"} <ArrowRight size={15}/></Link>
</div>
        </section>

        <section className="mt-5 card-soft p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><div className="flex items-center gap-2"><Dumbbell size={17} className="text-[var(--green)]"/><p className="font-extrabold">Your personal activity and nutrition baseline</p></div><p className="mt-2 max-w-2xl text-xs leading-5 text-[var(--muted)]">{energy ? energy.note : 'Complete your profile with age, height, weight and BMR equation preference to see an estimate. Medical conditions may mean generic targets are not appropriate.'}</p></div>
            {energy && !energy.requires_clinician_review && <div className="min-w-[180px] rounded-2xl bg-white p-4"><p className="text-xs text-[var(--muted)]">Indicative maintenance</p><p className="mt-1 text-2xl font-extrabold">{energy.maintenance_calories.toLocaleString('en-IN')}</p><p className="text-xs text-[var(--muted)]">kcal / day</p></div>}
          </div>
          {energy && !energy.requires_clinician_review && <p className="mt-3 text-[11px] text-[var(--muted)]">Indicative range {energy.suggested_calorie_range?.[0]?.toLocaleString('en-IN')}–{energy.suggested_calorie_range?.[1]?.toLocaleString('en-IN')} kcal; protein estimate {energy.protein_range_g?.[0]}–{energy.protein_range_g?.[1]} g/day. Not a prescription; monitor trends and seek professional advice where relevant.</p>}
        </section>
        <p className="mt-6 text-center text-[11px] text-[var(--muted)]">LifeOS is a wellness and productivity companion, not a medical device.</p>
      </div>
    </AppShell>
  );
}

function StatCard({ icon, label, value, suffix, tone, detail }: { icon: ReactNode; label: string; value: string | number; suffix: string; tone: string; detail: string }) {
  const colors: Record<string, string> = { amber: 'bg-[#fff4df] text-[#a66d1d]', green: 'bg-[#eaf4e7] text-[#236b4b]', purple: 'bg-[#f0edfb] text-[#7160aa]', blue: 'bg-[#eaf1fb] text-[#476caa]' };
  return <div className="card p-4 sm:p-5"><div className={`mb-4 grid h-9 w-9 place-items-center rounded-xl ${colors[tone]}`}>{icon}</div><p className="text-xs font-semibold text-[var(--muted)]">{label}</p><div className="mt-1 flex items-baseline gap-1"><span className="stat-value text-[25px]">{value}</span><span className="text-[10px] text-[var(--muted)]">{suffix}</span></div><p className="mt-2 text-[10px] text-[var(--muted)]">{detail}</p></div>;
}
