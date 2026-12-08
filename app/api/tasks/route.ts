import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const taskSchema = z.object({ title: z.string().trim().min(2).max(180), description: z.string().max(500).optional().default(''), area: z.enum(['career','learning','personal']).default('career'), due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional() });

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data: careerProfile } = await (supabase as any).from('career_profiles').select('career_enabled').eq('user_id', user.id).maybeSingle();
  if (!careerProfile?.career_enabled) return NextResponse.json({ tasks: [] });
  const { data, error } = await (supabase as any).from('career_tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
  if (error) return NextResponse.json({ error: 'Could not load tasks.' }, { status: 500 });
  return NextResponse.json({ tasks: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data: careerProfile } = await (supabase as any).from('career_profiles').select('career_enabled').eq('user_id', user.id).maybeSingle();
  if (!careerProfile?.career_enabled) return NextResponse.json({ error: 'Enable your personal career planner before adding tasks.' }, { status: 409 });
  const parsed = taskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Task title must be 2–180 characters.' }, { status: 400 });
  const { data, error } = await (supabase as any).from('career_tasks').insert({ ...parsed.data, user_id: user.id }).select('*').single();
  if (error) return NextResponse.json({ error: 'Could not save task.' }, { status: 500 });
  return NextResponse.json({ task: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data: careerProfile } = await (supabase as any).from('career_profiles').select('career_enabled').eq('user_id', user.id).maybeSingle();
  if (!careerProfile?.career_enabled) return NextResponse.json({ error: 'Enable your personal career planner before updating tasks.' }, { status: 409 });
  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().uuid(), status: z.enum(['todo','in_progress','done']) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid task update.' }, { status: 400 });
  const { data, error } = await (supabase as any).from('career_tasks').update({ status: parsed.data.status, updated_at: new Date().toISOString() }).eq('id', parsed.data.id).eq('user_id', user.id).select('*').single();
  if (error) return NextResponse.json({ error: 'Could not update task.' }, { status: 500 });
  return NextResponse.json({ task: data });
}
