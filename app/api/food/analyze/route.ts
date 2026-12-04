import OpenAI from 'openai';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { foodLogSchema } from '@/lib/schemas';

export const runtime = 'nodejs';
export const maxDuration = 30;

const prompt = `You are a careful food-photo nutrition estimator for a personal wellness app.
Analyze only the visible food. Do not infer exact weights or hidden ingredients. Return valid JSON only, matching this structure:
{
  "meal_name": "short meal description",
  "meal_type": "breakfast|lunch|dinner|snack|other",
  "calories_min": 0,
  "calories_max": 0,
  "protein_g": 0,
  "carbs_g": 0,
  "fat_g": 0,
  "items": [{"name":"food name","portion":"visible estimated portion","calories_min":0,"calories_max":0}],
  "estimate_notes": "what is uncertain and what extra detail would improve the estimate"
}
Rules:
- Estimate a plausible range, not an exact value. Calories max must be >= min.
- Use rounded, conservative estimates; totals should agree approximately with item ranges.
- Account for visible serving size, but explicitly flag uncertainty from oil, ghee, sauces, sugar, fillings and cooking method.
- If portion size is unclear, mention that in estimate_notes and widen the range.
- If the image is not food or is too unclear, return a JSON object with meal_name "Unable to identify meal", calories_min/max 0, macros 0, items [], and explain why in estimate_notes.
- Never judge the user's food, prescribe a diet, diagnose a condition, or infer body/health status from an image.`;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY is not configured on the server.' }, { status: 503 });

  const formData = await request.formData();
  const image = formData.get('image');
  const extraDetails = String(formData.get('details') || '').trim().slice(0, 500);
  if (!(image instanceof File)) return NextResponse.json({ error: 'Please upload a food photo.' }, { status: 400 });
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(image.type)) return NextResponse.json({ error: 'Use a JPG, PNG or WEBP image.' }, { status: 415 });
  if (image.size > 4 * 1024 * 1024) return NextResponse.json({ error: 'Image must be 4 MB or smaller.' }, { status: 413 });

  const db = supabase as any;
  const lifetimeCapUsd = Number(process.env.LIFEOS_OPENAI_SOFT_CAP_USD || '3.25');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const dayStart = new Date(`${today}T00:00:00+05:30`).toISOString();
  const { count: todayCount } = await db.from('ai_usage_logs').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('operation', 'food_image_analysis').gte('created_at', dayStart);
  if ((todayCount ?? 0) >= 8) return NextResponse.json({ error: 'Daily photo-analysis limit reached (8). Try again tomorrow to protect your API balance.' }, { status: 429 });
  const { data: usageRows, error: usageReadError } = await db.from('ai_usage_logs').select('estimated_cost_usd').eq('user_id', user.id).range(0, 9999);
  if (usageReadError) return NextResponse.json({ error: 'AI usage tracking is unavailable. Apply supabase/schema.sql before using the AI features.' }, { status: 503 });
  const alreadySpent = (usageRows ?? []).reduce((sum: number, row: any) => sum + Number(row.estimated_cost_usd || 0), 0);
  if (alreadySpent >= lifetimeCapUsd) return NextResponse.json({ error: `LifeOS API safety cap of $${lifetimeCapUsd.toFixed(2)} has been reached. Check your OpenAI usage and adjust LIFEOS_OPENAI_SOFT_CAP_USD only after adding credit.` }, { status: 429 });

  try {
    const bytes = Buffer.from(await image.arrayBuffer());
    const base64 = bytes.toString('base64');
    const dataUrl = `data:${image.type};base64,${base64}`;
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: 'gpt-6-luna',
      instructions: prompt,
      input: [{
        role: 'user',
        content: [
          { type: 'input_text', text: `Estimate the nutrition for the visible meal. Return JSON only. User-provided portion/preparation details (may be incomplete): ${extraDetails || 'None provided.'}` },
          { type: 'input_image', image_url: dataUrl, detail: 'low' },
        ],
      }],
      max_output_tokens: 650,
      store: false,
    });

    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;
    // GPT-6 Luna standard text-token rates; image tokens are included in input_tokens.
    const estimatedCost = (inputTokens * 0.10 + outputTokens * 0.50) / 1_000_000;
    const { error: usageWriteError } = await db.from('ai_usage_logs').insert({
      user_id: user.id,
      operation: 'food_image_analysis',
      model: 'gpt-6-luna',
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      estimated_cost_usd: estimatedCost,
    });
    if (usageWriteError) throw new Error('AI usage could not be recorded. Verify the usage-log RLS policy before trying another scan.');

    const raw = response.output_text?.trim();
    if (!raw) throw new Error('The model returned an empty response.');
    const jsonText = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const parsedJson = JSON.parse(jsonText);
    const parsed = foodLogSchema.safeParse({
      ...parsedJson,
      calories_min: Math.min(Math.round(Number(parsedJson.calories_min)), Math.round(Number(parsedJson.calories_max))),
      calories_max: Math.max(Math.round(Number(parsedJson.calories_min)), Math.round(Number(parsedJson.calories_max))),
      protein_g: Number(parsedJson.protein_g),
      carbs_g: Number(parsedJson.carbs_g),
      fat_g: Number(parsedJson.fat_g),
      estimate_notes: String(parsedJson.estimate_notes || ''),
      items: Array.isArray(parsedJson.items) ? parsedJson.items.map((item: any) => ({
        name: String(item.name || 'Food item'),
        portion: String(item.portion || 'Portion unclear'),
        calories_min: Math.min(Math.round(Number(item.calories_min || 0)), Math.round(Number(item.calories_max || 0))),
        calories_max: Math.max(Math.round(Number(item.calories_min || 0)), Math.round(Number(item.calories_max || 0))),
      })) : [],
    });
    if (!parsed.success) throw new Error('Nutrition estimate could not be validated. Please retake the photo.');
    return NextResponse.json({ estimate: parsed.data, usage: { estimated_cost_usd: estimatedCost }, disclaimer: 'Photo-based estimate only. Portion size and hidden ingredients can change actual calories.' });
  } catch (error) {
    console.error('Food analysis error:', error);
    const message = error instanceof Error ? error.message : 'Food analysis failed.';
    return NextResponse.json({ error: message.includes('OPENAI') ? message : 'Food analysis failed. Check API billing and try a clearer photo.' }, { status: 502 });
  }
}
