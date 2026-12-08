import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const now = new Date();
  const indiaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
  const start = new Date(`${indiaDate}T00:00:00+05:30`).toISOString();
  const end = new Date(new Date(`${indiaDate}T00:00:00+05:30`).getTime() + 86400000).toISOString();

  const db = supabase as any;
  const [profileResult, foodResult, vitalsResult, careerProfileResult] = await Promise.all([
    db.from('health_profiles').select('*').eq('user_id', user.id).maybeSingle(),
    db.from('food_logs').select('*').eq('user_id', user.id).gte('logged_at', start).lt('logged_at', end).order('logged_at', { ascending: false }),
    db.from('daily_vitals').select('*').eq('user_id', user.id).order('recorded_at', { ascending: false }).limit(1).maybeSingle(),
    db.from('career_profiles').select('career_enabled, current_job_role, target_roles, target_exit_date').eq('user_id', user.id).maybeSingle(),
  ]);

  if (profileResult.error) return NextResponse.json({ error: 'Could not load dashboard.' }, { status: 500 });
  const foods = foodResult.data ?? [];
  const totalCaloriesMin = foods.reduce((sum: number, item: any) => sum + (item.calories_min || 0), 0);
  const totalCaloriesMax = foods.reduce((sum: number, item: any) => sum + (item.calories_max || 0), 0);

  const careerProfile = careerProfileResult.data?.career_enabled ? careerProfileResult.data : null;
  let careerTasks: any[] = [];
  if (careerProfile) {
    const { data, error } = await db.from('career_tasks').select('*').eq('user_id', user.id).neq('status', 'done').order('due_date', { ascending: true }).limit(5);
    if (error) return NextResponse.json({ error: 'Could not load your career tasks.' }, { status: 500 });
    careerTasks = data ?? [];
  }

  return NextResponse.json({
    date: indiaDate,
    profile: profileResult.data,
    foodLogs: foods,
    calories: { min: totalCaloriesMin, max: totalCaloriesMax },
    latestVitals: vitalsResult.data,
    careerProfile,
    careerTasks,
  });
}
