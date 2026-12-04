import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { foodLogSchema } from '@/lib/schemas';

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const now = new Date();
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
  const start = new Date(`${day}T00:00:00+05:30`).toISOString();
  const end = new Date(new Date(`${day}T00:00:00+05:30`).getTime() + 86400000).toISOString();
  const { data, error } = await (supabase as any).from('food_logs').select('*').eq('user_id', user.id).gte('logged_at', start).lt('logged_at', end).order('logged_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Could not load food logs.' }, { status: 500 });
  return NextResponse.json({ logs: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = foodLogSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid food log.' }, { status: 400 });
  const { data, error } = await (supabase as any).from('food_logs').insert({ ...parsed.data, user_id: user.id }).select('*').single();
  if (error) {
    console.error('Food log insert failed:', error.message);
    return NextResponse.json({ error: 'Could not save this meal. Confirm the Supabase schema has been applied.' }, { status: 500 });
  }
  return NextResponse.json({ log: data }, { status: 201 });
}
