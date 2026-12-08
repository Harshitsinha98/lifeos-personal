'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '@/components/app-shell';
import { INDIAN_FOODS, getManualFoodById } from '@/lib/indian-foods';
import type { IndianFoodItem } from '@/lib/indian-foods';
import {
  Camera, CheckCircle2, ChevronDown, ImagePlus, LoaderCircle, Plus, RefreshCw,
  ScanSearch, Trash2, Utensils, X, BookOpen, Clock3, Flame, Salad, Sparkles
} from 'lucide-react';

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

type SmartFoodItem = {
  name: string;
  portion: string;
  calories_min: number;
  calories_max: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

type SmartFoodEstimate = {
  is_food: boolean;
  meal_name: string;
  meal_type: FoodEstimate['meal_type'];
  confidence: 'low' | 'medium' | 'high';
  portion_assumption: string;
  calories_min: number;
  calories_max: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  items: SmartFoodItem[];
  estimate_notes: string;
  clarification_question: string;
};

type ManualItem = { id: string; quantity: number };
type DailyPlan = {
  date: string;
  dietPlan: {
    title: string;
    meals: Array<{
      id: string; meal: 'breakfast' | 'lunch' | 'snack' | 'dinner'; name: string; description: string; serving: string;
      prep_minutes: number; calories: number; protein_g: number; carbs_g: number; fat_g: number;
      ingredients: string[]; steps: string[];
    }>;
    totals: { calories: number; protein_g: number; carbs_g: number; fat_g: number };
    energy: null | {
      maintenance_calories: number;
      suggested_calorie_range: [number, number] | null;
      protein_range_g: [number, number] | null;
      requires_clinician_review: boolean;
      note: string;
    };
    caution: boolean;
    note: string;
  };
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
  const [view, setView] = useState<'manual' | 'photo'>('manual');
  const [preview, setPreview] = useState('');
  const [estimate, setEstimate] = useState<FoodEstimate | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [mealType, setMealType] = useState<FoodEstimate['meal_type']>('lunch');
  const [smartMealType, setSmartMealType] = useState<FoodEstimate['meal_type'] | 'auto'>('auto');
  const [smartDescription, setSmartDescription] = useState('');
  const [smartEstimate, setSmartEstimate] = useState<SmartFoodEstimate | null>(null);
  const [smartBusy, setSmartBusy] = useState(false);
  const [smartError, setSmartError] = useState('');
  const [extraDetails, setExtraDetails] = useState('');
  const [manualFoodId, setManualFoodId] = useState(INDIAN_FOODS[0].id);
  const [manualQuantity, setManualQuantity] = useState('1');
  const [manualItems, setManualItems] = useState<ManualItem[]>([]);
  const [customFoods, setCustomFoods] = useState<IndianFoodItem[]>([]);
  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('1 serving');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [manualMealName, setManualMealName] = useState('');
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [planBusy, setPlanBusy] = useState(true);
  const [planError, setPlanError] = useState('');
  const [expandedRecipe, setExpandedRecipe] = useState<string | null>(null);

  async function loadLogs() {
    const response = await fetch('/api/food/log', { cache: 'no-store' });
    const payload = await response.json();
    if (response.ok) setLogs(payload.logs || []);
  }

  async function loadPlan() {
    setPlanBusy(true); setPlanError('');
    try {
      const response = await fetch('/api/recommendations', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not create today’s plan.');
      setPlan(payload);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Could not load today’s plan.');
    } finally {
      setPlanBusy(false);
    }
  }

  useEffect(() => { void loadLogs(); void loadPlan(); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function getFood(entryId: string) {
    return customFoods.find((food) => food.id === entryId) ?? getManualFoodById(entryId);
  }

  function addCustomFood() {
    const values = [customCalories, customProtein, customCarbs, customFat].map(Number);
    if (!customName.trim() || values.some((value) => !Number.isFinite(value) || value < 0) || values[0] > 4000 || values[1] > 300 || values[2] > 500 || values[3] > 300) {
      setError('Enter a food name and valid per-serving nutrition values.');
      return;
    }
    const food: IndianFoodItem = { id: 'custom-' + Date.now() + '-' + customFoods.length, name: customName.trim().slice(0, 100), serving: customServing.trim().slice(0, 80) || '1 serving', category: 'meal', calories: values[0], protein_g: values[1], carbs_g: values[2], fat_g: values[3] };
    setCustomFoods((current) => [...current, food]);
    setManualItems((current) => [...current, { id: food.id, quantity: 1 }]);
    setCustomName(''); setCustomCalories(''); setCustomProtein(''); setCustomCarbs(''); setCustomFat('');
    setError('');
  }

  const manualTotals = useMemo(() => manualItems.reduce((sum, entry) => {
    const food = customFoods.find((item) => item.id === entry.id) ?? getManualFoodById(entry.id);
    if (!food) return sum;
    return {
      calories: sum.calories + food.calories * entry.quantity,
      protein: sum.protein + food.protein_g * entry.quantity,
      carbs: sum.carbs + food.carbs_g * entry.quantity,
      fat: sum.fat + food.fat_g * entry.quantity,
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 }), [manualItems, customFoods]);

  function addManualItem() {
    const quantity = Number(manualQuantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10) {
      setError('Quantity must be between 0.25 and 10 servings.');
      return;
    }
    setManualItems((current) => [...current, { id: manualFoodId, quantity }]);
    setManualQuantity('1');
    setError('');
  }

  async function saveManualMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manualItems.length) { setError('Add at least one food item first.'); return; }
    setSaving(true); setError(''); setSaved(false);
    try {
      const items = manualItems.map((entry) => {
        const food = getFood(entry.id)!;
        const kcal = food.calories * entry.quantity;
        const portionQuantity = Number.isInteger(entry.quantity) ? entry.quantity.toString() : entry.quantity.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
        return {
          name: food.name,
          portion: `${portionQuantity} × ${food.serving}`,
          calories_min: Math.max(0, Math.round(kcal * 0.95)),
          calories_max: Math.round(kcal * 1.05),
        };
      });
      const payload = {
        meal_name: manualMealName.trim() || manualItems.map((entry) => getFood(entry.id)?.name).filter(Boolean).join(' + ').slice(0, 160),
        meal_type: mealType,
        calories_min: Math.max(0, Math.round(manualTotals.calories * 0.95)),
        calories_max: Math.round(manualTotals.calories * 1.05),
        protein_g: Number(manualTotals.protein.toFixed(1)),
        carbs_g: Number(manualTotals.carbs.toFixed(1)),
        fat_g: Number(manualTotals.fat.toFixed(1)),
        items,
        estimate_notes: 'Manual entry using standard Indian serving estimates. Actual nutrition varies with recipe, ingredient brands and oil/ghee quantity.',
      };
      const response = await fetch('/api/food/log', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save this meal.');
      setManualItems([]); setManualMealName(''); setSaved(true);
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this meal.');
    } finally {
      setSaving(false);
    }
  }

  async function estimateFreeTextMeal() {
    const description = smartDescription.trim();
    if (description.length < 2) {
      setSmartError('Describe what you ate, including the quantity if you know it.');
      return;
    }
    setSmartBusy(true); setSmartError(''); setSaved(false); setSmartEstimate(null);
    try {
      const response = await fetch('/api/food/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, meal_type: smartMealType }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not estimate this food.');
      setSmartEstimate(payload.estimate);
      setMealType(payload.estimate.meal_type);
    } catch (err) {
      setSmartError(err instanceof Error ? err.message : 'Could not estimate this food.');
    } finally {
      setSmartBusy(false);
    }
  }

  function updateSmartEstimate<K extends keyof SmartFoodEstimate>(key: K, value: SmartFoodEstimate[K]) {
    setSmartEstimate((current) => current ? { ...current, [key]: value } : current);
  }

  async function saveSmartMeal() {
    if (!smartEstimate) return;
    if (smartEstimate.calories_max < smartEstimate.calories_min) {
      setSmartError('Maximum calories must be at least the minimum calories.');
      return;
    }
    setSaving(true); setSmartError(''); setSaved(false);
    try {
      const response = await fetch('/api/food/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meal_name: smartEstimate.meal_name,
          meal_type: mealType,
          calories_min: Math.round(smartEstimate.calories_min),
          calories_max: Math.round(smartEstimate.calories_max),
          protein_g: Number(smartEstimate.protein_g.toFixed(1)),
          carbs_g: Number(smartEstimate.carbs_g.toFixed(1)),
          fat_g: Number(smartEstimate.fat_g.toFixed(1)),
          items: smartEstimate.items.map((item) => ({
            name: item.name,
            portion: item.portion,
            calories_min: item.calories_min,
            calories_max: item.calories_max,
            protein_g: item.protein_g,
            carbs_g: item.carbs_g,
            fat_g: item.fat_g,
          })),
          estimate_notes: [
            `Portion assumption: ${smartEstimate.portion_assumption}`,
            smartEstimate.estimate_notes,
            smartEstimate.clarification_question,
            `AI confidence: ${smartEstimate.confidence}`,
          ].filter(Boolean).join(' '),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save this meal.');
      setSmartEstimate(null); setSmartDescription(''); setSaved(true);
      await loadLogs();
    } catch (err) {
      setSmartError(err instanceof Error ? err.message : 'Could not save this meal.');
    } finally {
      setSaving(false);
    }
  }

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

  async function logRecipeMeal(meal: DailyPlan['dietPlan']['meals'][number]) {
    setSaving(true); setError(''); setSaved(false);
    try {
      const low = Math.max(0, Math.round(meal.calories * 0.95));
      const high = Math.round(meal.calories * 1.05);
      const response = await fetch('/api/food/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meal_name: meal.name,
          meal_type: meal.meal,
          calories_min: low,
          calories_max: high,
          protein_g: meal.protein_g,
          carbs_g: meal.carbs_g,
          fat_g: meal.fat_g,
          items: [{ name: meal.name, portion: meal.serving, calories_min: low, calories_max: high }],
          estimate_notes: 'Saved from the LifeOS recipe suggestion. Nutrition values are approximate and vary by ingredients and preparation.',
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not add this recipe to your food log.');
      setSaved(true);
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add this recipe to your food log.');
    } finally {
      setSaving(false);
    }
  }

  async function savePhotoMeal() {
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

  const total = logs.reduce((acc, log) => ({
    min: acc.min + log.calories_min,
    max: acc.max + log.calories_max,
    protein: acc.protein + Number(log.protein_g || 0),
    carbs: acc.carbs + Number(log.carbs_g || 0),
    fat: acc.fat + Number(log.fat_g || 0),
  }), { min: 0, max: 0, protein: 0, carbs: 0, fat: 0 });

  return (
    <AppShell name={name}>
      <div className="main-wrap max-w-5xl">
        <div className="mb-7">
          <p className="eyebrow">Nutrition intelligence</p>
          <h1 className="page-title mt-2">Eat well, without guesswork.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Log familiar Indian meals by serving size, scan a food photo, and use a daily recipe plan as a flexible guide.</p>
        </div>

        <section className="card mb-5 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div><p className="eyebrow">Today’s suggested menu</p><h2 className="mt-1 text-xl font-extrabold">{plan?.dietPlan.title || 'Your Indian meal plan'}</h2><p className="mt-1 text-xs text-[var(--muted)]">{plan?.date || 'Personalised from your profile'} · Example meal menu, not a calorie prescription</p></div>
            <button className="btn btn-secondary" onClick={loadPlan} disabled={planBusy}><RefreshCw size={15} className={planBusy ? 'animate-spin' : ''}/> Refresh plan</button>
          </div>
          {planBusy ? <div className="flex items-center gap-2 py-8 text-sm text-[var(--muted)]"><LoaderCircle className="animate-spin" size={17}/> Preparing recommendations from your profile…</div> :
          planError ? <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{planError}</div> :
          plan && <>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MacroStat label="Menu calories" value={plan.dietPlan.totals.calories} unit="kcal"/>
              <MacroStat label="Protein" value={Math.round(plan.dietPlan.totals.protein_g)} unit="g"/>
              <MacroStat label="Carbs" value={Math.round(plan.dietPlan.totals.carbs_g)} unit="g"/>
              <MacroStat label="Fat" value={Math.round(plan.dietPlan.totals.fat_g)} unit="g"/>
            </div>
            {plan.dietPlan.energy?.suggested_calorie_range && !plan.dietPlan.energy.requires_clinician_review &&
              <p className="mt-3 rounded-xl bg-[#f1f6ef] p-3 text-xs leading-5 text-[var(--green)]">Indicative daily starting range: {plan.dietPlan.energy.suggested_calorie_range[0].toLocaleString('en-IN')}–{plan.dietPlan.energy.suggested_calorie_range[1].toLocaleString('en-IN')} kcal. This is an estimate, not a prescribed target.</p>}
            {plan.dietPlan.caution && <p className="mt-3 rounded-xl bg-[#fff7e8] p-3 text-xs leading-5 text-[#79521c]">{plan.dietPlan.note}</p>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {plan.dietPlan.meals.map((meal) => <article key={meal.id} className="rounded-2xl border border-[var(--line)] p-4">
                <div className="flex items-center justify-between gap-2"><span className="pill capitalize">{meal.meal}</span><span className="inline-flex items-center gap-1 text-xs text-[var(--muted)]"><Clock3 size={13}/>{meal.prep_minutes} min</span></div>
                <h3 className="mt-3 font-extrabold">{meal.name}</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{meal.description}</p>
                <p className="mt-2 text-xs font-semibold">{meal.serving}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold"><span className="rounded-full bg-[#fff4df] px-2 py-1">{meal.calories} kcal</span><span className="rounded-full bg-[#edf5ec] px-2 py-1">P {meal.protein_g} g</span><span className="rounded-full bg-[#f1effa] px-2 py-1">C {meal.carbs_g} g</span><span className="rounded-full bg-[#f7f1ea] px-2 py-1">F {meal.fat_g} g</span></div>
                <button type="button" onClick={() => setExpandedRecipe(expandedRecipe === meal.id ? null : meal.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--green)]"><BookOpen size={14}/>{expandedRecipe === meal.id ? 'Hide recipe' : 'View recipe'}<ChevronDown size={13}/></button>
                {expandedRecipe === meal.id && <div className="mt-3 border-t border-[var(--line)] pt-3"><p className="text-xs font-extrabold">Ingredients</p><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-[var(--muted)]">{meal.ingredients.map((item) => <li key={item}>{item}</li>)}</ul><p className="mt-3 text-xs font-extrabold">Preparation</p><ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-5 text-[var(--muted)]">{meal.steps.map((step, index) => <li key={index}>{step}</li>)}</ol></div>}
                <button type="button" className="btn btn-secondary mt-3 w-full" disabled={saving} onClick={() => logRecipeMeal(meal)}><Plus size={14}/>{saving ? 'Saving…' : 'Add this recipe to my food log'}</button>
              </article>)}
            </div>
            <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">{plan.dietPlan.note}</p>
          </>}
        </section>

        <div className="mb-4 flex rounded-xl bg-[#edf2eb] p-1">
          <button type="button" onClick={() => setView('manual')} className={`flex-1 rounded-lg px-3 py-3 text-sm font-bold ${view === 'manual' ? 'bg-white text-[var(--green)] shadow-sm' : 'text-[var(--muted)]'}`}><Utensils size={16} className="mr-2 inline"/>Manual portion log</button>
          <button type="button" onClick={() => setView('photo')} className={`flex-1 rounded-lg px-3 py-3 text-sm font-bold ${view === 'photo' ? 'bg-white text-[var(--green)] shadow-sm' : 'text-[var(--muted)]'}`}><Camera size={16} className="mr-2 inline"/>AI photo scan</button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <section className="card p-5 sm:p-6">
            {view === 'manual' ? <>
              <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf5ec] text-[var(--green)]"><Utensils size={19}/></span><h2 className="text-lg font-extrabold">Add a meal manually</h2></div>
              <p className="mt-2 text-xs leading-5 text-[var(--muted)]">You can log a known serving below, or simply type any dish, restaurant meal, snack or drink. LifeOS AI will identify the food and estimate the macros.</p>

              <section className="mt-5 rounded-2xl border border-[#cfe0ca] bg-[#f5faf3] p-4 sm:p-5">
                <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e1efdc] text-[var(--green)]"><Sparkles size={18}/></span><div><p className="text-sm font-extrabold">AI food search & macro estimate</p><p className="text-[11px] text-[var(--muted)]">Type it naturally. No fixed food list required.</p></div></div>
                <label className="mt-4 block"><span className="field-label">What did you eat or drink?</span><textarea className="field min-h-[92px] resize-y" rows={3} maxLength={500} value={smartDescription} onChange={(e) => setSmartDescription(e.target.value)} placeholder="e.g. 2 medium aloo parathas cooked with a little ghee, 1 bowl curd and 1 cup chai with sugar&#10;Or: 2 slices of a medium Farmhouse pizza&#10;Or: 1 plate homemade chicken biryani"/></label>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label><span className="field-label">Meal slot</span><select className="field" value={smartMealType} onChange={(e) => setSmartMealType(e.target.value as FoodEstimate['meal_type'] | 'auto')}><option value="auto">AI detect automatically</option><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
                  <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={estimateFreeTextMeal} disabled={smartBusy || smartDescription.trim().length < 2}>{smartBusy ? <><LoaderCircle size={16} className="animate-spin"/> Analysing…</> : <><ScanSearch size={16}/> Estimate macros</>}</button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="rounded-full border border-[#d7e4d3] bg-white px-3 py-1.5 text-[10px] font-semibold text-[var(--muted)]" onClick={() => setSmartDescription('2 aloo parathas with 1 bowl curd and 1 cup chai')}>Try: Aloo paratha combo</button>
                  <button type="button" className="rounded-full border border-[#d7e4d3] bg-white px-3 py-1.5 text-[10px] font-semibold text-[var(--muted)]" onClick={() => setSmartDescription('1 full plate homemade chicken biryani with raita')}>Try: Chicken biryani</button>
                </div>
                {smartError && <div role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{smartError}</div>}
                {smartEstimate && <div className="mt-4 rounded-2xl border border-[#dce8d8] bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[var(--green)]">AI nutrition estimate</p><h3 className="mt-1 text-lg font-extrabold">{smartEstimate.meal_name}</h3></div>
                    <span className="rounded-full bg-[#edf5ec] px-2.5 py-1 text-[10px] font-bold capitalize text-[var(--green)]">{smartEstimate.confidence} confidence</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{smartEstimate.portion_assumption}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <MacroStat label="Calories" value={`${smartEstimate.calories_min}–${smartEstimate.calories_max}`} unit="kcal"/>
                    <MacroStat label="Protein" value={Number(smartEstimate.protein_g.toFixed(1))} unit="g"/>
                    <MacroStat label="Carbs" value={Number(smartEstimate.carbs_g.toFixed(1))} unit="g"/>
                    <MacroStat label="Fat" value={Number(smartEstimate.fat_g.toFixed(1))} unit="g"/>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-extrabold">Food breakdown</p>
                    <div className="mt-2 space-y-2">{smartEstimate.items.map((item, index) => <div key={`${item.name}-${index}`} className="rounded-xl bg-[#f6f9f5] p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold">{item.name}</p><p className="mt-0.5 text-[10px] text-[var(--muted)]">{item.portion}</p></div><p className="text-xs font-extrabold">{item.calories_min}–{item.calories_max} kcal</p></div>
                      <p className="mt-2 text-[10px] text-[var(--muted)]">P {Math.round(item.protein_g)} g · C {Math.round(item.carbs_g)} g · F {Math.round(item.fat_g)} g</p>
                    </div>)}</div>
                  </div>
                  {smartEstimate.estimate_notes && <p className="mt-3 rounded-xl bg-[#fff7e8] p-3 text-[11px] leading-5 text-[#79521c]">{smartEstimate.estimate_notes}</p>}
                  {smartEstimate.clarification_question && <p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">{smartEstimate.clarification_question}</p>}
                  <div className="mt-4 border-t border-[var(--line)] pt-4">
                    <p className="text-xs font-extrabold">Review or adjust before saving</p>
                    <div className="mt-3 form-grid">
                      <label className="span-2"><span className="field-label">Meal name</span><input className="field" maxLength={160} value={smartEstimate.meal_name} onChange={(e) => updateSmartEstimate('meal_name', e.target.value)}/></label>
                      <label><span className="field-label">Meal type</span><select className="field" value={mealType} onChange={(e) => setMealType(e.target.value as FoodEstimate['meal_type'])}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
                      <label><span className="field-label">Calories min</span><input className="field" type="number" min="0" max="3000" value={smartEstimate.calories_min} onChange={(e) => updateSmartEstimate('calories_min', Number(e.target.value))}/></label>
                      <label><span className="field-label">Calories max</span><input className="field" type="number" min="0" max="4000" value={smartEstimate.calories_max} onChange={(e) => updateSmartEstimate('calories_max', Number(e.target.value))}/></label>
                      <label><span className="field-label">Protein (g)</span><input className="field" type="number" min="0" max="300" step="0.1" value={smartEstimate.protein_g} onChange={(e) => updateSmartEstimate('protein_g', Number(e.target.value))}/></label>
                      <label><span className="field-label">Carbs (g)</span><input className="field" type="number" min="0" max="500" step="0.1" value={smartEstimate.carbs_g} onChange={(e) => updateSmartEstimate('carbs_g', Number(e.target.value))}/></label>
                      <label><span className="field-label">Fat (g)</span><input className="field" type="number" min="0" max="300" step="0.1" value={smartEstimate.fat_g} onChange={(e) => updateSmartEstimate('fat_g', Number(e.target.value))}/></label>
                    </div>
                  </div>
                  {saved && <p role="status" className="mt-3 rounded-xl bg-[#edf7e9] p-3 text-xs font-bold text-[var(--green)]">Meal added to your daily log.</p>}
                  <button type="button" className="btn btn-primary mt-4 w-full" onClick={saveSmartMeal} disabled={saving}>{saving ? 'Saving…' : 'Confirm & add to today’s food log'} <CheckCircle2 size={16}/></button>
                </div>}
                <p className="mt-3 text-[10px] leading-4 text-[var(--muted)]">AI estimates are approximate, not a lab reading. Include quantity, bowl/plate size, oil or ghee, sugar and restaurant/brand details to improve accuracy.</p>
              </section>

              <form onSubmit={saveManualMeal} className="mt-5 space-y-4">
                <div className="form-grid">
                  <label><span className="field-label">Meal type</span><select className="field" value={mealType} onChange={(e) => setMealType(e.target.value as FoodEstimate['meal_type'])}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
                  <label><span className="field-label">Meal name (optional)</span><input className="field" maxLength={160} value={manualMealName} onChange={(e) => setManualMealName(e.target.value)} placeholder="e.g. Ghar ka lunch"/></label>
                </div>
                <div className="rounded-2xl bg-[#f6f9f5] p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_125px_auto] sm:items-end">
                    <label><span className="field-label">Indian food item</span><select className="field" value={manualFoodId} onChange={(e) => setManualFoodId(e.target.value)}>{INDIAN_FOODS.map((food) => <option key={food.id} value={food.id}>{food.name} — {food.serving}</option>)}</select></label>
                    <label><span className="field-label">Servings</span><input className="field" type="number" min="0.25" max="10" step="0.25" value={manualQuantity} onChange={(e) => setManualQuantity(e.target.value)}/></label>
                    <button type="button" className="btn btn-secondary" onClick={addManualItem}><Plus size={16}/> Add item</button>
                  </div>
                  <details className="mt-4 rounded-xl border border-dashed border-[#cbd8c9] bg-white p-3">
                    <summary className="cursor-pointer text-xs font-bold text-[var(--green)]">Add a custom or packaged food with label macros</summary>
                    <div className="mt-3 space-y-3">
                      <div className="form-grid">
                        <label className="span-2"><span className="field-label">Food name</span><input className="field" maxLength={100} value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="e.g. Protein yoghurt"/></label>
                        <label className="span-2"><span className="field-label">Serving description</span><input className="field" maxLength={80} value={customServing} onChange={(e) => setCustomServing(e.target.value)} placeholder="e.g. 1 cup (150 g)"/></label>
                        <label><span className="field-label">Calories / serving</span><input className="field" type="number" min="0" max="4000" value={customCalories} onChange={(e) => setCustomCalories(e.target.value)} placeholder="kcal"/></label>
                        <label><span className="field-label">Protein (g)</span><input className="field" type="number" min="0" max="300" step="0.1" value={customProtein} onChange={(e) => setCustomProtein(e.target.value)}/></label>
                        <label><span className="field-label">Carbs (g)</span><input className="field" type="number" min="0" max="500" step="0.1" value={customCarbs} onChange={(e) => setCustomCarbs(e.target.value)}/></label>
                        <label><span className="field-label">Fat (g)</span><input className="field" type="number" min="0" max="300" step="0.1" value={customFat} onChange={(e) => setCustomFat(e.target.value)}/></label>
                      </div>
                      <button type="button" className="btn btn-secondary w-full" onClick={addCustomFood}><Plus size={15}/> Add custom food</button>
                      <p className="text-[10px] text-[var(--muted)]">Best for packaged foods: copy the per-serving values from the nutrition label.</p>
                    </div>
                  </details>
                  {manualItems.length > 0 && <div className="mt-4 space-y-2">
                    {manualItems.map((entry, index) => {
                      const food = getFood(entry.id);
                      if (!food) return null;
                      return <div key={`${entry.id}-${index}`} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3"><div className="min-w-0"><p className="truncate text-sm font-bold">{food.name}</p><p className="mt-0.5 text-[11px] text-[var(--muted)]">{entry.quantity} × {food.serving}</p></div><div className="flex items-center gap-3"><p className="text-xs font-extrabold">{Math.round(food.calories * entry.quantity)} kcal</p><button type="button" onClick={() => setManualItems((current) => current.filter((_, i) => i !== index))} className="text-[var(--muted)]" aria-label={`Remove ${food.name}`}><X size={16}/></button></div></div>;
                    })}
                  </div>}
                </div>
                <div className="rounded-2xl border border-[#dce8d8] p-4">
                  <p className="text-xs font-extrabold text-[var(--muted)]">Meal estimate</p>
                  <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <MacroStat label="Calories" value={Math.round(manualTotals.calories)} unit="kcal"/>
                    <MacroStat label="Protein" value={Number(manualTotals.protein.toFixed(1))} unit="g"/>
                    <MacroStat label="Carbs" value={Number(manualTotals.carbs.toFixed(1))} unit="g"/>
                    <MacroStat label="Fat" value={Number(manualTotals.fat.toFixed(1))} unit="g"/>
                  </div>
                  <p className="mt-2 text-[10px] leading-4 text-[var(--muted)]">The saved calorie value includes a ±5% estimate range because recipes and oil amounts vary.</p>
                </div>
                {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
                {saved && <div role="status" className="flex items-center gap-2 rounded-xl bg-[#edf7e9] p-3 text-sm font-bold text-[var(--green)]"><CheckCircle2 size={17}/> Meal added to your food log.</div>}
                <button className="btn btn-primary w-full" disabled={saving || !manualItems.length}>{saving ? 'Saving…' : 'Save manual meal'} <CheckCircle2 size={16}/></button>
              </form>
            </> : <>
              <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf5ec] text-[var(--green)]"><ScanSearch size={19}/></span><h2 className="text-lg font-extrabold">AI meal scanner</h2></div>
              <label className="mb-3 mt-5 block"><span className="field-label">Portion or preparation details (optional)</span><input className="field" maxLength={500} value={extraDetails} onChange={(e) => setExtraDetails(e.target.value)} placeholder="e.g. 2 medium rotis, 1 tsp ghee, homemade dal"/></label>
              {!preview ? <div className="food-upload"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e9f2e7] text-[var(--green)]"><Camera size={26}/></div><p className="mt-3 font-extrabold">Take a meal photo</p><p className="mt-1 text-xs text-[var(--muted)]">Keep the whole plate in frame, preferably from above.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button className="btn btn-primary" type="button" onClick={() => cameraRef.current?.click()}><Camera size={16}/> Open camera</button><button className="btn btn-secondary" type="button" onClick={() => galleryRef.current?.click()}><ImagePlus size={16}/> Choose photo</button></div></div> : <div className="space-y-3"><img src={preview} alt="Selected meal" className="food-image"/><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-[var(--muted)]">Photo is analysed and not saved to your food log until confirmed.</p><button className="btn btn-secondary !px-3 !py-2 text-xs" onClick={() => { setPreview(''); setEstimate(null); setSaved(false); setError(''); }}><Trash2 size={14}/> Remove</button></div></div>}
              <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={(e) => analyze(e.target.files?.[0])}/>
              <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => analyze(e.target.files?.[0])}/>
              {busy && <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f1f6ef] p-4 text-sm font-semibold text-[var(--green)]"><LoaderCircle className="animate-spin" size={18}/> Analysing visible food and portions…</div>}
              {error && <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              {saved && <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#edf7e9] p-3 text-sm font-bold text-[var(--green)]"><CheckCircle2 size={17}/> Meal added to today’s food log.</div>}
              {estimate && <div className="mt-5 rounded-2xl border border-[#dce8d8] bg-[#f7faf6] p-4 sm:p-5">
                <div><p className="eyebrow">Estimated meal</p><h3 className="mt-1 text-xl font-extrabold">{estimate.meal_name}</h3></div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"><MacroStat label="Calories" value={`${estimate.calories_min}–${estimate.calories_max}`} unit="kcal"/><MacroStat label="Protein" value={Math.round(estimate.protein_g)} unit="g"/><MacroStat label="Carbs" value={Math.round(estimate.carbs_g)} unit="g"/><MacroStat label="Fat" value={Math.round(estimate.fat_g)} unit="g"/></div>
                <div className="mt-4 space-y-2">{estimate.items.map((item, index) => <div key={`${item.name}-${index}`} className="flex justify-between gap-3 border-b border-[#e5ece2] pb-2 text-xs last:border-0"><div><p className="font-bold">{item.name}</p><p className="mt-0.5 text-[var(--muted)]">{item.portion}</p></div><p className="shrink-0 font-bold">{item.calories_min}–{item.calories_max} kcal</p></div>)}</div>
                {estimate.estimate_notes && <p className="mt-3 rounded-xl bg-[#fff7e8] p-3 text-xs leading-5 text-[#79521c]">{estimate.estimate_notes}</p>}
                <label className="mt-4 block"><span className="field-label">Meal type</span><select className="field" value={mealType} onChange={(e) => setMealType(e.target.value as FoodEstimate['meal_type'])}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
                {estimate.items.length > 0 && <button className="btn btn-primary mt-4 w-full" onClick={savePhotoMeal} disabled={saving}>{saving ? 'Saving…' : 'Confirm and add to food log'} <CheckCircle2 size={16}/></button>}
              </div>}
              <p className="mt-4 text-[11px] leading-5 text-[var(--muted)]">AI estimates cannot reliably detect exact weight, hidden oil, ghee, sugar or recipe details. Adjust with your own portion information where possible.</p>
            </>}
          </section>

          <aside className="space-y-5">
            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><p className="eyebrow">Today</p><h2 className="mt-1 text-lg font-extrabold">Food summary</h2></div><Utensils className="text-[var(--green)]" size={19}/></div>
              <p className="mt-5 text-xs text-[var(--muted)]">Calories logged</p><p className="mt-1 text-3xl font-extrabold tracking-[-.05em]">{total.min.toLocaleString('en-IN')}–{total.max.toLocaleString('en-IN')} <span className="text-sm font-semibold text-[var(--muted)]">kcal</span></p>
              <div className="mt-3 grid grid-cols-3 gap-2">{[['Protein', total.protein], ['Carbs', total.carbs], ['Fat', total.fat]].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-[#f5f8f3] p-3"><p className="text-[10px] text-[var(--muted)]">{label}</p><p className="mt-1 text-base font-extrabold">{Math.round(Number(value))} g</p></div>)}</div>
              <p className="mt-2 text-[11px] text-[var(--muted)]">Only meals you confirmed or entered are counted.</p>
            </section>
            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between"><h2 className="font-extrabold">Today’s meals</h2><span className="pill">{logs.length} logged</span></div>
              <div className="mt-4 space-y-3">{logs.length ? logs.map((log) => <div key={log.id} className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3 last:border-0"><div className="min-w-0"><p className="truncate text-sm font-bold">{log.meal_name}</p><p className="mt-1 text-[11px] capitalize text-[var(--muted)]">{log.meal_type}</p></div><p className="shrink-0 text-xs font-extrabold">{log.calories_min}–{log.calories_max} kcal</p></div>) : <p className="rounded-xl bg-[#f5f8f3] p-4 text-xs leading-5 text-[var(--muted)]">No meals logged yet. Add a manual portion or confirm a photo scan.</p>}</div>
            </section>
            <section className="card-soft p-5"><div className="flex items-center gap-2"><Salad size={17} className="text-[var(--green)]"/><h3 className="font-extrabold">How to improve accuracy</h3></div><ul className="mt-3 space-y-2 text-xs leading-5 text-[var(--muted)]"><li>• Use the same katori or roti size consistently.</li><li>• Include oil, ghee, sugar and drinks where relevant.</li><li>• For packaged food, use the nutrition label if available.</li><li>• Treat photo and catalogue macros as estimates.</li></ul></section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function MacroStat({ label, value, unit }: { label: string; value: string | number; unit: string }) {
  return <div className="rounded-xl bg-[#f5f8f3] p-3"><p className="text-[10px] font-semibold text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-extrabold">{value}<span className="ml-1 text-[10px] font-medium text-[var(--muted)]">{unit}</span></p></div>;
}
