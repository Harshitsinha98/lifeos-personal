import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const careerSchema = z.object({
  career_enabled: z.boolean(),
  current_job_role: z.string().trim().max(120).default(''),
  target_roles: z.array(z.string().trim().min(1).max(100)).max(8).default([]),
  target_exit_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  preferred_locations: z.array(z.string().trim().min(1).max(100)).max(10).default([]),
  current_salary_inr: z.number().min(0).max(100000000).nullable().optional(),
  target_salary_inr: z.number().min(0).max(100000000).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await (supabase as any)
    .from('career_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: 'Could not load career preferences.' }, { status: 500 });
  return NextResponse.json({
    profile: data ?? {
      career_enabled: false,
      current_job_role: '',
      target_roles: [],
      target_exit_date: null,
      preferred_locations: [],
      current_salary_inr: null,
      target_salary_inr: null,
      skills: [],
    },
  });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = careerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Check your career preferences.' }, { status: 400 });
  }

  const { data, error } = await (supabase as any)
    .from('career_profiles')
    .upsert({
      ...parsed.data,
      target_exit_date: parsed.data.target_exit_date || null,
      current_salary_inr: parsed.data.current_salary_inr ?? null,
      target_salary_inr: parsed.data.target_salary_inr ?? null,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    .select('*')
    .single();

  if (error) {
    console.error('Career profile update failed:', error.message);
    return NextResponse.json({ error: 'Could not save your career preferences.' }, { status: 500 });
  }
  return NextResponse.json({ profile: data });
}
