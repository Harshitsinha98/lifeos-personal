'use client';

import { useEffect, useRef, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Camera, CheckCircle2, ImagePlus, LoaderCircle, RotateCcw, ScanSearch, Trash2, Utensils } from 'lucide-react';

type FoodEstimate = {
  meal_name: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other';
  calories_min: number;
  calories_max: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  items: { name: string; portion: string; calories_min: number; calories_max: number }[];
  estimate_notes: string;
};

async function optimizeImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 15 * 1024 * 1024) throw new Error('Please choose a photo smaller than 15 MB.');
  const bitmap = await createImageBitmap(file);
  const maxDimension = 1280;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not process this image on your device.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Image compression failed.')), 'image/jpeg', 0.78));
  return new File([blob], 'lifeos-food.jpg', { type: 'image/jpeg' });
}

export function NutritionClient({ name }: { name: string }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  const [estimate, setEstimate] = useState<FoodEstimate | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [mealType, setMealType] = useState<FoodEstimate['meal_type']>('other');
  const [extraDetails, setExtraDetails] = useState('');

  async function loadLogs() {
    const response = await fetch('/api/food/log', { cache: 'no-store' });
    const payload = await response.json();
    if (response.ok) setLogs(payload.logs || []);
  }
  useEffect(() => { void loadLogs(); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function analyze(file?: File) {
    if (!file) return;
    setBusy(true); setError(''); setEstimate(null); setSaved(false);
    if (preview) URL.revokeObjectURL(preview);
    const newPreview = URL.createObjectURL(file);
    setPreview(newPreview);
    try {
      const optimized = await optimizeImage(file);
      const body = new FormData();
      body.append('image', optimized);
      body.append('details', extraDetails);
      const response = await fetch('/api/food/analyze', { method: 'POST', body });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not analyse this food photo.');
      setEstimate(payload.estimate);
      setMealType(payload.estimate.meal_type);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo analysis failed.');
    } finally {
      setBusy(false);
    }
  }

  async function saveMeal() {
    if (!estimate) return;
    setSaving(true); setError('');
    try {
      const response = await fetch('/api/food/log', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...estimate, meal_type: mealType }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save this meal.');
      setSaved(true); setEstimate(null); setPreview('');
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this meal.');
    } finally {
      setSaving(false);
    }
  }

  const total = logs.reduce((acc, log) => ({ min: acc.min + log.calories_min, max: acc.max + log.calories_max }), { min: 0, max: 0 });

  return (
    <AppShell name={name}>
      <div className="main-wrap max-w-4xl">
        <div className="mb-7"><p className="eyebrow">Nutrition intelligence</p><h1 className="page-title mt-2">Food, made easier.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Take a photo of your meal. LifeOS will identify visible foods, estimate portions and give you a calorie range to review before saving.</p></div>
        <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf5ec] text-[var(--green)]"><ScanSearch size={19}/></span><h2 className="text-lg font-extrabold">AI meal scanner</h2></div>
            <div className="mt-5">
              <label className="mb-3 block"><span className="field-label">Portion or preparation details (optional)</span><input className="field" maxLength={500} value={extraDetails} onChange={(e) => setExtraDetails(e.target.value)} placeholder="e.g. 2 medium rotis, 1 tsp ghee, homemade dal"/></label>
              {!preview ? <div className="food-upload"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e9f2e7] text-[var(--green)]"><Camera size={26}/></div><p className="mt-3 font-extrabold">Take a meal photo</p><p className="mt-1 text-xs text-[var(--muted)]">Keep the whole plate in frame, preferably from above.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button className="btn btn-primary" type="button" onClick={() => cameraRef.current?.click()}><Camera size={16}/> Open camera</button><button className="btn btn-secondary" type="button" onClick={() => galleryRef.current?.click()}><ImagePlus size={16}/> Choose photo</button></div></div> : <div className="space-y-3"><img src={preview} alt="Selected meal" className="food-image"/><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-[var(--muted)]">Photo is analysed and not saved to your food log.</p><button className="btn btn-secondary !px-3 !py-2 text-xs" onClick={() => { setPreview(''); setEstimate(null); setSaved(false); setError(''); }}><Trash2 size={14}/> Remove</button></div></div>}
              <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={(e) => analyze(e.target.files?.[0])}/>
              <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => analyze(e.target.files?.[0])}/>
            </div>
            {busy && <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f1f6ef] p-4 text-sm font-semibold text-[var(--green)]"><LoaderCircle className="animate-spin" size={18}/> Analysing visible food and portions…</div>}
            {error && <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            {saved && <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#edf7e9] p-3 text-sm font-bold text-[var(--green)]"><CheckCircle2 size={17}/> Meal added to today’s food log.</div>}
            {estimate && <div className="mt-5 rounded-2xl border border-[#dce8d8] bg-[#f7faf6] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="eyebrow">Estimated meal</p><h3 className="mt-1 text-xl font-extrabold">{estimate.meal_name}</h3></div><span className="pill">Photo estimate</span></div>
              <div className="mt-4 rounded-xl bg-white p-4"><p className="text-xs font-semibold text-[var(--muted)]">Estimated calories</p><p className="mt-1 text-3xl font-extrabold tracking-[-.05em]">{estimate.calories_min}–{estimate.calories_max} <span className="text-sm font-semibold text-[var(--muted)]">kcal</span></p></div>
              <div className="mt-3 grid grid-cols-3 gap-2">{[['Protein', estimate.protein_g, 'g'], ['Carbs', estimate.carbs_g, 'g'], ['Fat', estimate.fat_g, 'g']].map(([label, value, unit]) => <div key={String(label)} className="rounded-xl bg-white p-3"><p className="text-[10px] text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-extrabold">{Number(value).toFixed(0)}<span className="ml-1 text-xs font-medium text-[var(--muted)]">{unit}</span></p></div>)}</div>
              <div className="mt-4 space-y-2">{estimate.items.map((item, index) => <div key={`${item.name}-${index}`} className="flex justify-between gap-3 border-b border-[#e5ece2] pb-2 text-xs last:border-0"><div><p className="font-bold">{item.name}</p><p className="mt-0.5 text-[var(--muted)]">{item.portion}</p></div><p className="shrink-0 font-bold">{item.calories_min}–{item.calories_max} kcal</p></div>)}</div>
              {estimate.estimate_notes && <p className="mt-3 rounded-xl bg-[#fff7e8] p-3 text-xs leading-5 text-[#79521c]">{estimate.estimate_notes}</p>}
              <label className="mt-4 block"><span className="field-label">Meal type</span><select className="field" value={mealType} onChange={(e) => setMealType(e.target.value as FoodEstimate['meal_type'])}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
              {estimate.items.length > 0 ? <button className="btn btn-primary mt-4 w-full" onClick={saveMeal} disabled={saving}>{saving ? 'Saving…' : 'Confirm and add to food log'} <CheckCircle2 size={16}/></button> : <p className="mt-4 rounded-xl bg-[#fff7e8] p-3 text-xs text-[#79521c]">I couldn’t confidently identify a meal in this photo. Try a clearer photo rather than saving a zero-calorie entry.</p>}
            </div>}
            <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">AI estimates cannot reliably detect exact weight, hidden oil, ghee, sugar or recipe details. Adjust with your own portion information where possible. Image analysis may use API credits.</p>
          </section>
          <aside className="space-y-5">
            <section className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Today</p><h2 className="mt-1 text-lg font-extrabold">Food summary</h2></div><Utensils className="text-[var(--green)]" size={19}/></div><p className="mt-5 text-xs text-[var(--muted)]">Estimated calories logged</p><p className="mt-1 text-3xl font-extrabold tracking-[-.05em]">{total.min}–{total.max} <span className="text-sm font-semibold text-[var(--muted)]">kcal</span></p><p className="mt-2 text-xs text-[var(--muted)]">Based on meals you confirmed today.</p></section>
            <section className="card p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-extrabold">Today’s meals</h2><span className="pill">{logs.length} logged</span></div><div className="mt-4 space-y-3">{logs.length ? logs.map((log) => <div key={log.id} className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3 last:border-0"><div className="min-w-0"><p className="truncate text-sm font-bold">{log.meal_name}</p><p className="mt-1 text-[11px] capitalize text-[var(--muted)]">{log.meal_type}</p></div><p className="shrink-0 text-xs font-extrabold">{log.calories_min}–{log.calories_max}</p></div>) : <p className="rounded-xl bg-[#f5f8f3] p-4 text-xs leading-5 text-[var(--muted)]">No meals logged yet. Your first confirmed scan will appear here.</p>}</div></section>
            <section className="card-soft p-5"><h3 className="font-extrabold">How to get a better estimate</h3><ul className="mt-3 space-y-2 text-xs leading-5 text-[var(--muted)]"><li>• Photograph the full plate from above.</li><li>• Avoid strong shadows and blurry images.</li><li>• Tell LifeOS about oil, ghee, sauces or drinks.</li><li>• Mention the bowl or roti size if known.</li></ul></section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
