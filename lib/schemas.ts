import { z } from 'zod';

export const profileSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  age: z.coerce.number().int().min(18).max(100),
  sex: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
  height_cm: z.coerce.number().min(100).max(230),
  current_weight_kg: z.coerce.number().min(30).max(300),
  target_weight_kg: z.union([z.coerce.number().min(30).max(300), z.literal(''), z.null()]).optional(),
  activity_level: z.enum(['sedentary', 'light', 'moderate', 'high']),
  diet_preference: z.enum(['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan', 'no_preference']),
  fitness_goal: z.enum(['body_recomposition', 'fat_loss', 'muscle_gain', 'general_fitness']),
  workout_access: z.enum(['home', 'gym', 'both', 'walking_first']),
  fitness_experience: z.enum(['beginner', 'intermediate', 'advanced']),
  medical_conditions: z.array(z.string().max(80)).max(20),
  medications: z.string().max(1000).optional().default(''),
  allergies: z.string().max(1000).optional().default(''),
  injuries_or_limitations: z.string().max(1000).optional().default(''),
  notes: z.string().max(1000).optional().default(''),
});

export const foodLogSchema = z.object({
  meal_name: z.string().min(1).max(160),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'other']),
  calories_min: z.number().int().min(0).max(3000),
  calories_max: z.number().int().min(0).max(4000),
  protein_g: z.number().min(0).max(300),
  carbs_g: z.number().min(0).max(500),
  fat_g: z.number().min(0).max(300),
  estimate_notes: z.string().max(1000).default(''),
  items: z.array(z.object({
    name: z.string().max(100),
    portion: z.string().max(100),
    calories_min: z.number().int().min(0).max(3000),
    calories_max: z.number().int().min(0).max(4000),
    protein_g: z.number().min(0).max(300).optional().default(0),
    carbs_g: z.number().min(0).max(500).optional().default(0),
    fat_g: z.number().min(0).max(300).optional().default(0),
  })).max(20),
});
