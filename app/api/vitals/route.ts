import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const vitalsSchema = z.object({
  weight_kg: z.number().min(30).max(300).nullable().optional(),
  systolic_bp: z.number().int().min(60).max(250).nullable().optional(),
  diastolic_bp: z.number().int().min(30).max(150).nullable().optional(),
  resting_heart_rate: z.number().int().min(30).max(220).nullable().optional(),
  spo2: z.number().min(50).max(100).nullable().optional(),
  blood_glucose_mg_dl: z.number().min(20).max(600).nullable().optional(),
  steps: z.number().int().min(0).max(100000).nullable().optional(),
  sleep_hours: z.number().min(0).max(24).nullable().optional(),
  water_ml: z.number().int().min(0).max(10000).nullable().optional(),
  note: z.string().max(500).optional().default(''),
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data, error } = await (supabase as any).from('daily_vitals').select('*').eq('user_id', user.id).order('recorded_at', { ascending: false }).limit(30);
  if (error) return NextResponse.json({ error: 'Could not load vitals.' }, { status: 500 });
  return NextResponse.json({ vitals: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = vitalsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check the measurement values.' }, { status: 400 });
  if (!Object.values(parsed.data).some((value) => value !== null && value !== undefined && value !== '')) return NextResponse.json({ error: 'Enter at least one measured value.' }, { status: 400 });
  const { data, error } = await (supabase as any).from('daily_vitals').insert({ ...parsed.data, user_id: user.id }).select('*').single();
  if (error) return NextResponse.json({ error: 'Could not save measurements.' }, { status: 500 });
  return NextResponse.json({ vital: data }, { status: 201 });
}
