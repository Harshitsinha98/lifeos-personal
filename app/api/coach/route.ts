import OpenAI from 'openai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

const requestSchema = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2000) })).min(1).max(12),
  include_health_profile: z.boolean().optional().default(false),
  include_career_profile: z.boolean().optional().default(false),
});

const coachInstructions = `You are LifeOS, a personal wellness, nutrition, fitness, habit and optional career companion.
Respond in the language and tone the user uses. Be practical, concise, honest and respectful. Do not assume the user's name, gender, location, profession, career target or relationship to another account.

HEALTH & SAFETY:
- You are a wellness assistant, not a doctor, dietitian, physiotherapist or medical device.
- Do not diagnose conditions, interpret a single vital reading as a diagnosis, or suggest changing prescribed medicines.
- Do not provide extreme weight-loss diets, starvation, dehydration, supplement/medicine regimens, or unsafe exercise instructions.
- If health conditions, pregnancy, breastfeeding, kidney or heart concerns, or eating-disorder history are present, do not prescribe calorie/protein targets or weight-loss plans; encourage clinician or registered-dietitian review.
- Use profile context only when the user has opted to include it. Treat it as self-reported, possibly incomplete.
- Clearly label estimates and uncertainty. Never invent measurements.

CAREER:
- Career planning is optional and individual to the signed-in user.
- Use only career details explicitly supplied in this conversation or the opted-in career profile context.
- Never assume a Service Desk role, a Full Stack target, a salary, an exit date, an employer, or another person's career plan.
- If no career context is supplied, ask what goal the user wants to work toward rather than assuming one.

GENERAL:
- Give 2–4 practical actions, not an overwhelming to-do list.
- Do not invent work achievements, job vacancies or API usage.
- Ask one useful follow-up question when critical information is missing.`;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Send 1–12 recent chat messages (each up to 2,000 characters).' }, { status: 400 });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY is not configured on the server.' }, { status: 503 });

  const db = supabase as any;
  const cap = Number(process.env.LIFEOS_OPENAI_SOFT_CAP_USD || '3.25');
  const { data: usageRows, error: usageReadError } = await db.from('ai_usage_logs').select('estimated_cost_usd').eq('user_id', user.id).range(0, 9999);
  if (usageReadError) return NextResponse.json({ error: 'AI usage tracking is unavailable. Apply supabase/schema.sql before using the AI features.' }, { status: 503 });
  const spent = (usageRows ?? []).reduce((sum: number, row: any) => sum + Number(row.estimated_cost_usd || 0), 0);
  if (spent >= cap) return NextResponse.json({ error: `LifeOS AI safety cap of $${cap.toFixed(2)} has been reached. Review API usage before increasing it.` }, { status: 429 });

  const { data: profile } = parsed.data.include_health_profile
    ? await db.from('health_profiles').select('age, sex, height_cm, current_weight_kg, activity_level, diet_preference, fitness_goal, workout_access, fitness_experience, medical_conditions, allergies, injuries_or_limitations').eq('user_id', user.id).maybeSingle()
    : { data: null };
  const { data: careerProfile } = parsed.data.include_career_profile
    ? await db.from('career_profiles').select('career_enabled, current_job_role, target_roles, target_exit_date, preferred_locations, skills').eq('user_id', user.id).maybeSingle()
    : { data: null };
  const { data: latestVitals } = parsed.data.include_health_profile
    ? await db.from('daily_vitals').select('weight_kg, systolic_bp, diastolic_bp, resting_heart_rate, spo2, steps, sleep_hours, water_ml, recorded_at').eq('user_id', user.id).order('recorded_at', { ascending: false }).limit(1).maybeSingle()
    : { data: null };
  const context = {
    selfReportedProfile: profile ? {
      age: profile.age,
      sex_for_energy_equation: profile.sex,
      height_cm: profile.height_cm,
      current_weight_kg: profile.current_weight_kg,
      activity_level: profile.activity_level,
      diet_preference: profile.diet_preference,
      fitness_goal: profile.fitness_goal,
      workout_access: profile.workout_access,
      fitness_experience: profile.fitness_experience,
      reported_medical_conditions: profile.medical_conditions,
      food_allergies_or_restrictions: profile.allergies,
      reported_injuries_or_limitations: profile.injuries_or_limitations,
    } : null,
    latestMeasuredVitals: latestVitals || null,
    careerProfile: careerProfile?.career_enabled ? careerProfile : null,
    note: 'This context is self-reported / user-entered, may be incomplete, and is provided only for this response.',
  };

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: 'gpt-6-luna',
      instructions: coachInstructions,
      input: [
        { role: 'user', content: `User context (treat as unverified and incomplete; included only if user opted in):\n${JSON.stringify(context)}` },
        ...parsed.data.messages.map((message) => ({ role: message.role, content: message.content })),
      ],
      max_output_tokens: 900,
      store: false,
    });
    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;
    const estimatedCost = (inputTokens * 0.10 + outputTokens * 0.50) / 1_000_000;
    const { error: usageWriteError } = await db.from('ai_usage_logs').insert({ user_id: user.id, operation: 'lifeos_coach', model: 'gpt-6-luna', input_tokens: inputTokens, output_tokens: outputTokens, estimated_cost_usd: estimatedCost });
    if (usageWriteError) throw new Error('AI usage could not be recorded. Verify the usage-log RLS policy before trying again.');
    return NextResponse.json({ reply: response.output_text || 'I could not generate a response. Please try again.', estimated_cost_usd: estimatedCost });
  } catch (error) {
    console.error('LifeOS coach error:', error);
    return NextResponse.json({ error: 'LifeOS could not respond. Check your API balance and try again.' }, { status: 502 });
  }
}
