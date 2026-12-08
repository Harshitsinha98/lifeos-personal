'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '@/components/app-shell';
import { Activity, CheckCircle2, Dumbbell, HeartPulse, LoaderCircle, Plus, Scale } from 'lucide-react';

type Workout = { id: string; workout_name: string; location: string; duration_minutes: number; perceived_effort: number | null; performed_at: string };

const homePlan = [
  { name: 'Lower-body pattern', detail: 'Chair squat or controlled bodyweight squat', alternative: '—' },
  { name: 'Push pattern', detail: 'Wall / incline push-up, if comfortable', alternative: '—' },
  { name: 'Pull pattern', detail: 'Resistance-band or light backpack row', alternative: '—' },
  { name: 'Hip and glute pattern', detail: 'Glute bridge or supported hip hinge', alternative: '—' },
  { name: 'Core and easy movement', detail: 'Dead bug or comfortable walk', alternative: '—' },
];
const gymPlan = [
  { name: 'Lower-body pattern', detail: 'Leg press or supported squat variation' },
  { name: 'Push pattern', detail: 'Machine chest press' },
  { name: 'Pull pattern', detail: 'Seated cable row' },
  { name: 'Hip and glute pattern', detail: 'Light hip hinge / machine option with coaching' },
  { name: 'Core and easy movement', detail: 'Dead bug or comfortable treadmill walk' },
];

export function FitnessClient({ name, medicalConditions, experience, workoutAccess, fitnessGoal }: { name: string; medicalConditions: string[]; experience: string; workoutAccess: string; fitnessGoal: string }) {
  const [mode, setMode] = useState<'home' | 'gym'>('home');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [vitals, setVitals] = useState<any[]>([]);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [workoutName, setWorkoutName] = useState('Full-body session');
  const [duration, setDuration] = useState('30');
  const [effort, setEffort] = useState('5');
  const [weight, setWeight] = useState('');
  const [steps, setSteps] = useState('');
  const [sleep, setSleep] = useState('');
  const [water, setWater] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [spo2, setSpo2] = useState('');
  const [glucose, setGlucose] = useState('');
  const [savingWorkout, setSavingWorkout] = useState(false);
  const [savingVitals, setSavingVitals] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const [workoutResponse, vitalsResponse, recommendationResponse] = await Promise.all([fetch('/api/workouts', { cache: 'no-store' }), fetch('/api/vitals', { cache: 'no-store' }), fetch('/api/recommendations', { cache: 'no-store' })]);
    const workoutPayload = await workoutResponse.json();
    const vitalsPayload = await vitalsResponse.json();
    const recommendationPayload = await recommendationResponse.json();
    if (workoutResponse.ok) setWorkouts(workoutPayload.workouts || []);
    if (vitalsResponse.ok) setVitals(vitalsPayload.vitals || []);
    if (recommendationResponse.ok) setRecommendation(recommendationPayload.workoutPlan || null);
  }
  useEffect(() => { void load(); }, []);

  async function saveWorkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSavingWorkout(true); setMessage(''); setError('');
    try {
      const response = await fetch('/api/workouts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workout_name: workoutName, location: mode, duration_minutes: Number(duration), perceived_effort: effort ? Number(effort) : null }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save workout.');
      setWorkouts((current) => [payload.workout, ...current]); setMessage('Workout saved. Nice work logging the session.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save workout.'); }
    finally { setSavingWorkout(false); }
  }

  async function saveVitals(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSavingVitals(true); setMessage(''); setError('');
    const fields: Record<string, number | null> = {
      weight_kg: weight ? Number(weight) : null,
      steps: steps ? Number(steps) : null,
      sleep_hours: sleep ? Number(sleep) : null,
      water_ml: water ? Number(water) : null,
      systolic_bp: systolic ? Number(systolic) : null,
      diastolic_bp: diastolic ? Number(diastolic) : null,
      resting_heart_rate: heartRate ? Number(heartRate) : null,
      spo2: spo2 ? Number(spo2) : null,
      blood_glucose_mg_dl: glucose ? Number(glucose) : null,
    };
    try {
      const response = await fetch('/api/vitals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save measurements.');
      setVitals((current) => [payload.vital, ...current]); setWeight(''); setSteps(''); setSleep(''); setWater(''); setSystolic(''); setDiastolic(''); setHeartRate(''); setSpo2(''); setGlucose('');
      setMessage('Measurements saved. Trends will become more useful with consistent readings.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save measurements.'); }
    finally { setSavingVitals(false); }
  }

  const todayWorkouts = workouts.filter((workout) => new Date(workout.performed_at).toDateString() === new Date().toDateString()).length;
  const lastVitals = vitals[0];
  const safetyFlag = medicalConditions.length > 0;
  const plan = mode === 'home' ? homePlan : gymPlan;

  return (
    <AppShell name={name}>
      <div className="main-wrap max-w-5xl">
        <div className="mb-7"><p className="eyebrow">Training and recovery</p><h1 className="page-title mt-2">Stronger, one session at a time.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Your daily movement recommendation is based on your own fitness goal, experience and access. Log sessions and measured vitals to track progress over time.</p></div>
        {message && <div role="status" className="mb-4 rounded-xl bg-[#edf7e9] p-3 text-sm text-[var(--green)]">{message}</div>}
        {error && <div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {safetyFlag && <div className="mb-5 rounded-2xl border border-[#eed9ac] bg-[#fff7e8] p-4 text-xs leading-5 text-[#79521c]"><strong>Personalised exercise caution:</strong> Your profile includes a health condition. Ask your clinician what activity and intensity are appropriate before following a generic workout template. LifeOS will not auto-prescribe exercise intensity.</div>}
        {recommendation && <section className="mb-5 rounded-[24px] border border-[#dce8d8] bg-[#f7faf6] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="eyebrow">Today’s recommendation</p><h2 className="mt-1 text-xl font-extrabold">{recommendation.title}</h2></div>{recommendation.duration_minutes !== null && <span className="pill">{recommendation.duration_minutes} min</span>}</div>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{recommendation.focus}</p>
          {recommendation.activities?.length ? <ul className="mt-4 grid gap-2 sm:grid-cols-2">{recommendation.activities.map((item: string, index: number) => <li key={index} className="rounded-xl bg-white p-3 text-sm">{item}</li>)}</ul> : <p className="mt-4 rounded-xl bg-white p-3 text-xs leading-5 text-[var(--muted)]">No generic exercise routine has been prescribed for this profile. Follow your clinician’s clearance and record the movement they have approved.</p>}
          <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">{recommendation.caution}</p>
        </section>}
        <section className="grid gap-4 sm:grid-cols-3"><div className="card p-4"><div className="flex items-center gap-2 text-[var(--green)]"><Dumbbell size={17}/><p className="text-xs font-bold">Workouts logged</p></div><p className="mt-3 text-3xl font-extrabold">{workouts.length}</p><p className="mt-1 text-[11px] text-[var(--muted)]">Recent sessions</p></div><div className="card p-4"><div className="flex items-center gap-2 text-[var(--green)]"><Activity size={17}/><p className="text-xs font-bold">Sessions today</p></div><p className="mt-3 text-3xl font-extrabold">{todayWorkouts}</p><p className="mt-1 text-[11px] text-[var(--muted)]">No need to train every day</p></div><div className="card p-4"><div className="flex items-center gap-2 text-[var(--green)]"><Scale size={17}/><p className="text-xs font-bold">Latest weight</p></div><p className="mt-3 text-3xl font-extrabold">{lastVitals?.weight_kg ? `${Number(lastVitals.weight_kg).toFixed(1)} kg` : '—'}</p><p className="mt-1 text-[11px] text-[var(--muted)]">Only measured entries</p></div></section>
        <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Workout log</p><h2 className="mt-1 text-xl font-extrabold">Record a session</h2></div><span className="pill">{experience}</span></div>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#f2f6f0] p-1"><button className={`rounded-lg p-2 text-sm font-bold ${mode === 'home' ? 'bg-white text-[var(--green)] shadow-sm' : 'text-[var(--muted)]'}`} onClick={() => setMode('home')}>Home</button><button className={`rounded-lg p-2 text-sm font-bold ${mode === 'gym' ? 'bg-white text-[var(--green)] shadow-sm' : 'text-[var(--muted)]'}`} onClick={() => setMode('gym')}>Gym</button></div>
            <form onSubmit={saveWorkout} className="mt-4 space-y-3"><label className="block"><span className="field-label">Session name</span><input className="field" required value={workoutName} onChange={(e) => setWorkoutName(e.target.value)}/></label><div className="form-grid"><label><span className="field-label">Duration (minutes)</span><input className="field" type="number" min="1" max="600" required value={duration} onChange={(e) => setDuration(e.target.value)}/></label><label><span className="field-label">Effort (1–10)</span><select className="field" value={effort} onChange={(e) => setEffort(e.target.value)}>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label></div><button className="btn btn-primary w-full" disabled={savingWorkout}>{savingWorkout ? 'Saving…' : 'Save workout'} <Plus size={16}/></button></form>
            <div className="mt-5 border-t border-[var(--line)] pt-4"><h3 className="text-sm font-extrabold">Recent sessions</h3><div className="mt-3 space-y-2">{workouts.length ? workouts.slice(0, 4).map((workout) => <div key={workout.id} className="flex justify-between gap-3 text-xs"><div><p className="font-bold">{workout.workout_name}</p><p className="mt-1 capitalize text-[var(--muted)]">{workout.location} · {new Date(workout.performed_at).toLocaleDateString()}</p></div><span className="font-bold">{workout.duration_minutes} min</span></div>) : <p className="text-xs text-[var(--muted)]">No sessions logged yet.</p>}</div></div>
          </div>
          <div className="card p-5 sm:p-6"><div className="flex items-center gap-2"><HeartPulse size={19} className="text-[var(--green)]"/><div><p className="eyebrow">Health check-in</p><h2 className="text-xl font-extrabold">Log measured vitals</h2></div></div><p className="mt-2 text-xs leading-5 text-[var(--muted)]">Only enter readings from a reliable device. You do not need to measure every field daily.</p>
            <form onSubmit={saveVitals} className="mt-4 space-y-3"><div className="form-grid"><label><span className="field-label">Weight (kg)</span><input className="field" type="number" min="30" max="300" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Steps</span><input className="field" type="number" min="0" max="100000" value={steps} onChange={(e) => setSteps(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Sleep (hours)</span><input className="field" type="number" min="0" max="24" step="0.5" value={sleep} onChange={(e) => setSleep(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Water (mL)</span><input className="field" type="number" min="0" max="10000" value={water} onChange={(e) => setWater(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Systolic BP</span><input className="field" type="number" min="60" max="250" value={systolic} onChange={(e) => setSystolic(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Diastolic BP</span><input className="field" type="number" min="30" max="150" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} placeholder="Optional"/></label><label><span className="field-label">Resting heart rate</span><input className="field" type="number" min="30" max="220" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} placeholder="bpm"/></label><label><span className="field-label">SpO₂ (%)</span><input className="field" type="number" min="50" max="100" step="0.1" value={spo2} onChange={(e) => setSpo2(e.target.value)} placeholder="Optional"/></label><label className="span-2"><span className="field-label">Blood glucose (mg/dL)</span><input className="field" type="number" min="20" max="600" step="0.1" value={glucose} onChange={(e) => setGlucose(e.target.value)} placeholder="Optional"/></label></div><button className="btn btn-secondary w-full" disabled={savingVitals}>{savingVitals ? 'Saving…' : 'Save measured values'} <CheckCircle2 size={16}/></button></form>
          </div>
        </section>
        <section className="mt-5 card p-5 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="eyebrow">Movement ideas</p><h2 className="mt-1 text-xl font-extrabold">Home + gym movement library</h2><p className="mt-1 text-xs text-[var(--muted)]">Reference movements only. Your daily recommendation above uses your selected goal: {fitnessGoal.replaceAll('_', ' ')}.</p></div><span className="pill">{mode === 'home' ? 'Home options' : 'Gym options'}</span></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{plan.map((item) => <div key={item.name} className="rounded-xl bg-[#f5f8f3] p-4"><p className="text-xs font-bold text-[var(--green)]">{item.name}</p><p className="mt-1 text-sm font-semibold">{item.detail}</p></div>)}</div><p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">Start with technique and comfortable effort, not maximal weights. Stop for chest pain, faintness, unusual breathlessness or sharp pain and seek appropriate medical advice. A trainer can help with exercise technique.</p></section>
      </div>
    </AppShell>
  );
}
