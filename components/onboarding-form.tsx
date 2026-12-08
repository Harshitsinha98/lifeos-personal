'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { ArrowRight, HeartPulse, ShieldCheck } from 'lucide-react';

type Profile = Record<string, any> | null;
const conditionOptions = [
  ['diabetes', 'Diabetes'],
  ['pregnancy', 'Pregnancy'],
  ['breastfeeding', 'Breastfeeding'],
  ['postpartum', 'Postpartum recovery'],
  ['hypertension', 'High blood pressure'],
  ['kidney_condition', 'Kidney condition'],
  ['heart_condition', 'Heart condition'],
  ['thyroid_condition', 'Thyroid condition'],
  ['asthma', 'Asthma'],
  ['eating_disorder_history', 'Eating disorder history'],
  ['other_condition', 'Other / prefer to discuss'],
] as const;

export function OnboardingForm({ initialProfile, suggestedName }: { initialProfile: Profile; suggestedName: string }) {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: initialProfile?.full_name ?? suggestedName,
    age: initialProfile?.age ?? '',
    sex: initialProfile?.sex ?? 'prefer_not_to_say',
    height_cm: initialProfile?.height_cm ?? '',
    current_weight_kg: initialProfile?.current_weight_kg ?? '',
    target_weight_kg: initialProfile?.target_weight_kg ?? '',
    activity_level: initialProfile?.activity_level ?? 'light',
    diet_preference: initialProfile?.diet_preference ?? 'no_preference',
    fitness_goal: initialProfile?.fitness_goal ?? 'body_recomposition',
    workout_access: initialProfile?.workout_access ?? 'both',
    fitness_experience: initialProfile?.fitness_experience ?? 'beginner',
    medical_conditions: initialProfile?.medical_conditions ?? [],
    medications: initialProfile?.medications ?? '',
    allergies: initialProfile?.allergies ?? '',
    injuries_or_limitations: initialProfile?.injuries_or_limitations ?? '',
    notes: initialProfile?.notes ?? '',
  });
  const [vitals, setVitals] = useState({ systolic_bp: '', diastolic_bp: '', resting_heart_rate: '', spo2: '', blood_glucose_mg_dl: '', steps: '', sleep_hours: '', water_ml: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleCondition(condition: string) {
    setForm((current) => ({
      ...current,
      medical_conditions: current.medical_conditions.includes(condition)
        ? current.medical_conditions.filter((item: string) => item !== condition)
        : [...current.medical_conditions, condition],
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
          height_cm: Number(form.height_cm),
          current_weight_kg: Number(form.current_weight_kg),
          target_weight_kg: form.target_weight_kg === '' ? null : Number(form.target_weight_kg),
          vitals: Object.fromEntries(Object.entries(vitals).map(([key, value]) => [key, value === '' ? null : Number(value)])),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save your profile.');
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell name={form.full_name}>
      <div className="main-wrap max-w-3xl">
        <div className="mb-7">
          <p className="eyebrow">Your starting point</p>
          <h1 className="page-title mt-2">Let’s understand your baseline.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Add what you know. You can leave optional vitals blank and update them later. LifeOS will not invent missing measurements.</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ec] text-[var(--green)]"><HeartPulse size={20}/></span><div><h2 className="font-extrabold">Personal and body profile</h2><p className="text-xs text-[var(--muted)]">Used for baseline estimates</p></div></div>
            <div className="form-grid">
              <label className="span-2"><span className="field-label">Your name</span><input className="field" required value={form.full_name} onChange={(e) => update('full_name', e.target.value)}/></label>
              <label><span className="field-label">Age</span><input className="field" type="number" min="18" max="100" required placeholder="e.g. 28" value={form.age} onChange={(e) => update('age', e.target.value)}/></label>
              <label><span className="field-label">Sex used for BMR equation</span><select className="field" value={form.sex} onChange={(e) => update('sex', e.target.value as any)}><option value="prefer_not_to_say">Prefer not to say</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></label>
              <label><span className="field-label">Height (cm)</span><input className="field" type="number" min="100" max="230" step="0.1" required placeholder="e.g. 172" value={form.height_cm} onChange={(e) => update('height_cm', e.target.value)}/></label>
              <label><span className="field-label">Current weight (kg)</span><input className="field" type="number" min="30" max="300" step="0.1" required placeholder="e.g. 78" value={form.current_weight_kg} onChange={(e) => update('current_weight_kg', e.target.value)}/></label>
              <label><span className="field-label">Target weight (optional)</span><input className="field" type="number" min="30" max="300" step="0.1" placeholder="Optional" value={form.target_weight_kg} onChange={(e) => update('target_weight_kg', e.target.value)}/></label>
              <label><span className="field-label">Daily activity outside workouts</span><select className="field" value={form.activity_level} onChange={(e) => update('activity_level', e.target.value as any)}><option value="sedentary">Mostly sitting</option><option value="light">Light activity</option><option value="moderate">Moderately active</option><option value="high">Very active</option></select></label>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-extrabold">Your transformation goal</h2>
            <p className="mb-4 mt-1 text-xs text-[var(--muted)]">You selected body recomposition and home + gym workouts.</p>
            <div className="form-grid">
              <label><span className="field-label">Primary goal</span><select className="field" value={form.fitness_goal} onChange={(e) => update('fitness_goal', e.target.value as any)}><option value="body_recomposition">Body recomposition</option><option value="fat_loss">Fat loss</option><option value="muscle_gain">Muscle gain</option><option value="general_fitness">General fitness</option></select></label>
              <label><span className="field-label">Workout access</span><select className="field" value={form.workout_access} onChange={(e) => update('workout_access', e.target.value as any)}><option value="both">Home + Gym</option><option value="home">Home only</option><option value="gym">Gym only</option><option value="walking_first">Start with walking</option></select></label>
              <label><span className="field-label">Fitness experience</span><select className="field" value={form.fitness_experience} onChange={(e) => update('fitness_experience', e.target.value as any)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
              <label><span className="field-label">Food preference</span><select className="field" value={form.diet_preference} onChange={(e) => update('diet_preference', e.target.value as any)}><option value="no_preference">No preference</option><option value="vegetarian">Vegetarian</option><option value="eggetarian">Eggetarian</option><option value="non_vegetarian">Non-vegetarian</option><option value="vegan">Vegan</option></select></label>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-extrabold">Health screening</h2>
            <p className="mb-4 mt-1 text-xs leading-5 text-[var(--muted)]">Select any conditions that apply to you. This helps LifeOS avoid generic or unsuitable targets.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {conditionOptions.map(([value, label]) => <label key={value} className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3 text-xs font-semibold"><input type="checkbox" checked={form.medical_conditions.includes(value)} onChange={() => toggleCondition(value)} className="accent-[#236b4b]"/>{label}</label>)}
            </div>
            <div className="mt-4 grid gap-4">
              <label><span className="field-label">Medicines / supplements (optional)</span><textarea className="field min-h-20" value={form.medications} onChange={(e) => update('medications', e.target.value)} placeholder="Name, dose and frequency if you know them"/></label>
              <label><span className="field-label">Allergies and food restrictions</span><textarea className="field min-h-20" value={form.allergies} onChange={(e) => update('allergies', e.target.value)} placeholder="Food allergies, intolerances or restrictions"/></label>
              <label><span className="field-label">Injuries or movement limitations</span><textarea className="field min-h-20" value={form.injuries_or_limitations} onChange={(e) => update('injuries_or_limitations', e.target.value)} placeholder="Pain, old injuries, exercises to avoid"/></label>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-extrabold">Vitals baseline <span className="font-normal text-[var(--muted)]">· optional</span></h2>
            <p className="mb-4 mt-1 text-xs text-[var(--muted)]">Only enter readings you have actually measured. Leave unknown fields empty.</p>
            <div className="form-grid">
              <label><span className="field-label">Blood pressure · systolic</span><input className="field" type="number" min="60" max="250" placeholder="e.g. 120" value={vitals.systolic_bp} onChange={(e) => setVitals({ ...vitals, systolic_bp: e.target.value })}/></label>
              <label><span className="field-label">Blood pressure · diastolic</span><input className="field" type="number" min="30" max="150" placeholder="e.g. 80" value={vitals.diastolic_bp} onChange={(e) => setVitals({ ...vitals, diastolic_bp: e.target.value })}/></label>
              <label><span className="field-label">Resting heart rate (bpm)</span><input className="field" type="number" min="30" max="220" placeholder="Optional" value={vitals.resting_heart_rate} onChange={(e) => setVitals({ ...vitals, resting_heart_rate: e.target.value })}/></label>
              <label><span className="field-label">SpO₂ (%)</span><input className="field" type="number" min="50" max="100" step="0.1" placeholder="Optional" value={vitals.spo2} onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}/></label>
              <label><span className="field-label">Blood glucose (mg/dL)</span><input className="field" type="number" min="20" max="600" step="0.1" placeholder="Optional" value={vitals.blood_glucose_mg_dl} onChange={(e) => setVitals({ ...vitals, blood_glucose_mg_dl: e.target.value })}/></label>
              <label><span className="field-label">Average sleep (hours)</span><input className="field" type="number" min="0" max="24" step="0.5" placeholder="e.g. 7" value={vitals.sleep_hours} onChange={(e) => setVitals({ ...vitals, sleep_hours: e.target.value })}/></label>
              <label><span className="field-label">Daily steps (optional)</span><input className="field" type="number" min="0" max="100000" placeholder="e.g. 5000" value={vitals.steps} onChange={(e) => setVitals({ ...vitals, steps: e.target.value })}/></label>
              <label><span className="field-label">Water intake (mL)</span><input className="field" type="number" min="0" max="10000" placeholder="e.g. 2000" value={vitals.water_ml} onChange={(e) => setVitals({ ...vitals, water_ml: e.target.value })}/></label>
            </div>
          </section>
          <div className="rounded-2xl border border-[#dce8d8] bg-[#f0f7ed] p-4 text-xs leading-5 text-[#49634e]"><div className="mb-1 flex items-center gap-2 font-bold"><ShieldCheck size={15}/> Health data and safety</div>LifeOS estimates are for general wellness, not diagnosis or treatment. If you report a chronic condition, medication, injury or unusual vital reading, get a clinician’s input before using calorie, protein or exercise targets. Food-photo calorie counts are estimates, not exact measurements.</div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="btn btn-primary w-full py-4">{busy ? 'Saving your profile…' : 'Save baseline and open LifeOS'} <ArrowRight size={18}/></button>
        </form>
      </div>
    </AppShell>
  );
}
