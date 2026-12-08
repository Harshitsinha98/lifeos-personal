import OpenAI from 'openai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

const requestSchema = z.object({
  description: z.string().trim().min(2).max(500),
  meal_type: z.enum(['auto', 'breakfast', 'lunch', 'dinner', 'snack', 'other']).default('auto'),
});

const itemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  portion: z.string().trim().min(1).max(120),
  calories_min: z.number().int().min(0).max(3000),
  calories_max: z.number().int().min(0).max(4000),
  protein_g: z.number().min(0).max(300),
  carbs_g: z.number().min(0).max(500),
  fat_g: z.number().min(0).max(300),
}).refine((item) => item.calories_max >= item.calories_min, {
  message: 'Item calorie range is invalid.',
});

const estimateSchema = z.object({
  is_food: z.boolean(),
  meal_name: z.string().trim().min(1).max(160),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'other']),
  confidence: z.enum(['low', 'medium', 'high']),
  portion_assumption: z.string().max(300),
  calories_min: z.number().int().min(0).max(3000),
  calories_max: z.number().int().min(0).max(4000),
  protein_g: z.number().min(0).max(300),
  carbs_g: z.number().min(0).max(500),
  fat_g: z.number().min(0).max(300),
  items: z.array(itemSchema).max(10),
  estimate_notes: z.string().max(1000),
  clarification_question: z.string().max(300),
}).refine((estimate) => estimate.calories_max >= estimate.calories_min, {
  message: 'Meal calorie range is invalid.',
});

const instructions = `You are LifeOS Food Intelligence, a careful nutrition estimator for everyday meals.
The user may describe ANY food, drink, snack, restaurant item, packaged product, or homemade meal in plain language. Do not restrict yourself to a fixed catalogue. Understand spelling variations, Hindi/Hinglish food names, regional Indian dishes, international dishes, restaurant names and common serving units.

TASK:
- Interpret the user's description and estimate calories, protein, carbohydrates and fat for the amount they actually ate.
- Break mixed meals into their visible or described components (for example: 2 aloo parathas + curd + chai should produce separate items).
- Use the stated number of pieces, katoris, bowls, cups, slices, plates, grams or millilitres. Convert common household portions to a reasonable edible serving estimate.
- When quantity is missing, assume one typical adult serving, state that assumption clearly, and widen the calorie range. Do not ask for clarification before returning a useful estimate unless the food itself cannot be identified.
- Account for common preparation differences: oil/ghee, frying, gravy, cream, sugar, sauces, stuffing, skin/bone and restaurant-sized portions. State material unknowns.
- Estimate a plausible calorie range. Macros are best estimates, not laboratory values. Keep item breakdowns broadly consistent with the meal totals.
- If the user provides a branded packaged food or restaurant menu item, do not pretend you have the current nutrition label. Use a cautious known/common serving estimate and say that pack size, recipe or outlet can change it; ask for the label/photo only as an optional improvement.
- Infer meal_type from context when the caller passes auto. Otherwise use the requested meal_type.
- confidence is high only when food and portion are clear, medium when a usual serving must be assumed, low when quantity/recipe is notably unclear.
- If the text is not food or does not identify an edible item, set is_food false, use zero macros/calories, leave items empty and explain briefly.
- Never diagnose, prescribe dieting, shame food choices, or infer a person's health from what they ate.
Return only the schema-conforming structured result.`;

const outputFormat = {
  type: 'json_schema' as const,
  name: 'lifeos_food_nutrition_estimate',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      is_food: { type: 'boolean' },
      meal_name: { type: 'string' },
      meal_type: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack', 'other'] },
      confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
      portion_assumption: { type: 'string' },
      calories_min: { type: 'integer' },
      calories_max: { type: 'integer' },
      protein_g: { type: 'number' },
      carbs_g: { type: 'number' },
      fat_g: { type: 'number' },
      items: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string' },
            portion: { type: 'string' },
            calories_min: { type: 'integer' },
            calories_max: { type: 'integer' },
            protein_g: { type: 'number' },
            carbs_g: { type: 'number' },
            fat_g: { type: 'number' },
          },
          required: ['name', 'portion', 'calories_min', 'calories_max', 'protein_g', 'carbs_g', 'fat_g'],
        },
      },
      estimate_notes: { type: 'string' },
      clarification_question: { type: 'string' },
    },
    required: ['is_food', 'meal_name', 'meal_type', 'confidence', 'portion_assumption', 'calories_min', 'calories_max', 'protein_g', 'carbs_g', 'fat_g', 'items', 'estimate_notes', 'clarification_question'],
  },
};

function getIndiaDayStart() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  return new Date(`${today}T00:00:00+05:30`).toISOString();
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsedRequest = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsedRequest.success) {
    return NextResponse.json({ error: 'Describe the food and portion in 2–500 characters.' }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY is not configured on the server.' }, { status: 503 });

  const db = supabase as any;
  const dailyLimit = 20;
  const lifetimeCapUsd = Number(process.env.LIFEOS_OPENAI_SOFT_CAP_USD || '3.25');
  const dayStart = getIndiaDayStart();

  const { count: todayCount, error: countError } = await db
    .from('ai_usage_logs')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('operation', 'food_text_analysis')
    .gte('created_at', dayStart);

  if (countError) return NextResponse.json({ error: 'AI usage tracking is unavailable. Please retry later.' }, { status: 503 });
  if ((todayCount ?? 0) >= dailyLimit) {
    return NextResponse.json({ error: 'You have used today’s 20 AI food estimates. You can still use manual portions or try again tomorrow.' }, { status: 429 });
  }

  const { data: usageRows, error: usageReadError } = await db
    .from('ai_usage_logs')
    .select('estimated_cost_usd')
    .eq('user_id', user.id)
    .range(0, 9999);

  if (usageReadError) return NextResponse.json({ error: 'AI usage tracking is unavailable. Please try again later.' }, { status: 503 });
  const alreadySpent = (usageRows ?? []).reduce((sum: number, row: any) => sum + Number(row.estimated_cost_usd || 0), 0);
  if (alreadySpent >= lifetimeCapUsd) {
    return NextResponse.json({ error: `LifeOS AI safety cap of $${lifetimeCapUsd.toFixed(2)} has been reached for this account.` }, { status: 429 });
  }

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: 'gpt-6-luna',
      instructions,
      input: [{
        role: 'user',
        content: `Estimate the nutrition for this user-described food. Requested meal slot: ${parsedRequest.data.meal_type}. Description: ${parsedRequest.data.description}`,
      }],
      text: { format: outputFormat },
      max_output_tokens: 1400,
      store: false,
    });

    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;
    const estimatedCost = (inputTokens * 0.10 + outputTokens * 0.50) / 1_000_000;

    const raw = response.output_text?.trim();
    if (!raw) throw new Error('The AI returned an empty nutrition estimate.');
    const estimateJson = JSON.parse(raw);
    const parsedEstimate = estimateSchema.safeParse(estimateJson);
    if (!parsedEstimate.success) {
      console.error('Food text estimate validation failed:', parsedEstimate.error.flatten());
      throw new Error('The nutrition estimate could not be validated. Please add more detail and retry.');
    }

    const { error: usageWriteError } = await db.from('ai_usage_logs').insert({
      user_id: user.id,
      operation: 'food_text_analysis',
      model: 'gpt-6-luna',
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      estimated_cost_usd: estimatedCost,
    });
    if (usageWriteError) throw new Error('AI usage could not be recorded. Please contact support before retrying this request.');

    if (!parsedEstimate.data.is_food) {
      return NextResponse.json({
        error: parsedEstimate.data.estimate_notes || 'I could not identify this as food. Try describing a dish or drink.',
        usage: { estimated_cost_usd: estimatedCost },
      }, { status: 422 });
    }

    return NextResponse.json({
      estimate: parsedEstimate.data,
      usage: { estimated_cost_usd: estimatedCost },
      disclaimer: 'AI nutrition estimates are approximate. Actual macros vary with recipe, portion size, brand and cooking method.',
    });
  } catch (error) {
    console.error('LifeOS food text estimate error:', error);
    const message = error instanceof Error ? error.message : 'Food estimation failed.';
    if (message.includes('OPENAI_API_KEY')) {
      return NextResponse.json({ error: 'OpenAI API key is not configured correctly. Update OPENAI_API_KEY in Vercel.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'LifeOS could not estimate this food. Check OpenAI API billing and try a clearer description.' }, { status: 502 });
  }
}
