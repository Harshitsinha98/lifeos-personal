import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { profileSchema } from '@/lib/schemas';

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data, error } = await (supabase as any).from('health_profiles').select('*').eq('user_id', user.id).maybeSingle();
  if (error) return NextResponse.json({ error: 'Could not load profile.' }, { status: 500 });
  return NextResponse.json({ profile: data });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Please check your profile details.' }, { status: 400 });
  }

  const { vitals, ...profile } = body;
  const cleanProfile = {
    ...parsed.data,
    target_weight_kg: parsed.data.target_weight_kg === '' ? null : parsed.data.target_weight_kg,
    user_id: user.id,
    updated_at: new Date().toISOString(),
  };
  const db = supabase as any;
  const { error } = await db.from('health_profiles').upsert(cleanProfile, { onConflict: 'user_id' });
  if (error) {
    console.error('Profile upsert failed:', error.message);
    return NextResponse.json({ error: 'Could not save profile. Confirm the Supabase schema has been applied.' }, { status: 500 });
  }


  if (vitals && typeof vitals === 'object') {
    const hasVitals = Object.values(vitals).some((value) => value !== null && value !== undefined && value !== '');
    if (hasVitals) {
      const { error: vitalsError } = await (supabase as any).from('daily_vitals').insert({
        user_id: user.id,
        systolic_bp: vitals.systolic_bp ?? null,
        diastolic_bp: vitals.diastolic_bp ?? null,
        resting_heart_rate: vitals.resting_heart_rate ?? null,
        spo2: vitals.spo2 ?? null,
        blood_glucose_mg_dl: vitals.blood_glucose_mg_dl ?? null,
        steps: vitals.steps ?? null,
        sleep_hours: vitals.sleep_hours ?? null,
        water_ml: vitals.water_ml ?? null,
        weight_kg: parsed.data.current_weight_kg,
      });
      if (vitalsError) console.error('Initial vitals were not saved:', vitalsError.message);
    }
  }

  return NextResponse.json({ success: true });
}
