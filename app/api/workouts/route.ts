import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const workoutSchema = z.object({
  workout_name: z.string().trim().min(2).max(120),
  location: z.enum(['home','gym','outdoors']),
  duration_minutes: z.number().int().min(1).max(600),
  perceived_effort: z.number().int().min(1).max(10).nullable().optional(),
  notes: z.string().max(500).optional().default(''),
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data, error } = await (supabase as any).from('workout_logs').select('*').eq('user_id', user.id).order('performed_at', { ascending: false }).limit(30);
  if (error) return NextResponse.json({ error: 'Could not load workouts.' }, { status: 500 });
  return NextResponse.json({ workouts: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = workoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check the workout details.' }, { status: 400 });
  const { data, error } = await (supabase as any).from('workout_logs').insert({ ...parsed.data, user_id: user.id }).select('*').single();
  if (error) return NextResponse.json({ error: 'Could not save workout.' }, { status: 500 });
  return NextResponse.json({ workout: data }, { status: 201 });
}
