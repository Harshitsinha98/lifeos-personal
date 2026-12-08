import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { buildDailyDietPlan, buildDailyWorkoutPlan, type WellnessProfile } from '@/lib/recommendations';

export const dynamic = 'force-dynamic';

function indiaDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = supabase as any;
  const { data: profile, error } = await db
    .from('health_profiles')
    .select('age, sex, height_cm, current_weight_kg, target_weight_kg, activity_level, diet_preference, fitness_goal, workout_access, fitness_experience, medical_conditions, allergies, injuries_or_limitations, notes, updated_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: 'Could not load your health profile.' }, { status: 500 });
  if (!profile) return NextResponse.json({ error: 'Complete your health profile first.' }, { status: 409 });

  const date = indiaDate();
  const planProfile: WellnessProfile = {
    ...profile,
    height_cm: Number(profile.height_cm),
    current_weight_kg: Number(profile.current_weight_kg),
    target_weight_kg: profile.target_weight_kg == null ? null : Number(profile.target_weight_kg),
    medical_conditions: profile.medical_conditions || [],
  };
  const dietPlan = buildDailyDietPlan(planProfile, date);
  const workoutPlan = buildDailyWorkoutPlan(planProfile, date);

  // Persist the generated plan per user and local date. RLS and the explicit user_id
  // predicate keep each account's recommendations private from every other account.
  const { error: saveError } = await db.from('daily_wellness_plans').upsert({
    user_id: user.id,
    plan_date: date,
    diet_plan: dietPlan,
    workout_plan: workoutPlan,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,plan_date' });

  if (saveError) {
    console.error('Daily plan persistence failed:', saveError.message);
    return NextResponse.json({ error: 'Could not save today’s personal plan. Please retry.' }, { status: 500 });
  }

  return NextResponse.json({ date, dietPlan, workoutPlan });
}
