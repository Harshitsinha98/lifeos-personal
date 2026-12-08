import type { IndianRecipe } from '@/lib/indian-foods';
import { INDIAN_RECIPES } from '@/lib/indian-foods';
import { estimateEnergy } from '@/lib/health';

export type WellnessProfile = {
  age: number;
  sex: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg?: number | null;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'high';
  diet_preference: 'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan' | 'no_preference';
  fitness_goal: 'body_recomposition' | 'fat_loss' | 'muscle_gain' | 'general_fitness';
  workout_access: 'home' | 'gym' | 'both' | 'walking_first';
  fitness_experience: 'beginner' | 'intermediate' | 'advanced';
  medical_conditions?: string[];
  allergies?: string;
  injuries_or_limitations?: string;
  notes?: string;
};

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dailyIndex(date: string) {
  const parsed = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? new Date().getUTCDay() : parsed.getUTCDay();
}

function recipeAllowed(recipe: IndianRecipe, preference: WellnessProfile['diet_preference']) {
  return recipe.preference.includes(preference);
}

function chooseRecipe(meal: IndianRecipe['meal'], preference: WellnessProfile['diet_preference'], index: number) {
  const options = INDIAN_RECIPES.filter((recipe) => recipe.meal === meal && recipeAllowed(recipe, preference));
  return options[index % Math.max(options.length, 1)] ?? null;
}

export function buildDailyDietPlan(profile: WellnessProfile, date: string) {
  const index = dailyIndex(date);
  const mealTypes: IndianRecipe['meal'][] = ['breakfast', 'lunch', 'snack', 'dinner'];
  const hasListedAllergy = Boolean(profile.allergies?.trim()) && !/^(none|nil|n\/?a|no known allergies|no allergies)$/i.test(profile.allergies!.trim());
  const recipes = hasListedAllergy ? [] : mealTypes.map((meal, slot) => chooseRecipe(meal, profile.diet_preference, index + slot)).filter((item): item is IndianRecipe => Boolean(item));
  const totals = recipes.reduce((sum, recipe) => ({
    calories: sum.calories + recipe.calories,
    protein_g: sum.protein_g + recipe.protein_g,
    carbs_g: sum.carbs_g + recipe.carbs_g,
    fat_g: sum.fat_g + recipe.fat_g,
  }), { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 });
  const energy = estimateEnergy(profile);
  const caution = Boolean(profile.medical_conditions?.length) || hasListedAllergy ||
    /pregnan|breast.?feed|postpartum|kidney|renal|heart|diabetes|eating.disorder/i.test(profile.notes || '');
  return {
    date,
    title: profile.fitness_goal === 'fat_loss' ? 'Balanced Indian meals for gradual fat loss' : 'A balanced Indian meal plan',
    meals: recipes,
    totals,
    energy,
    caution,
    note: hasListedAllergy
      ? 'You have an allergy or food restriction recorded. LifeOS has paused automatic recipe suggestions because it cannot reliably interpret every allergy note. Check ingredients and ask a registered dietitian if you need a personalised meal plan.'
      : caution
      ? 'Your profile includes a health condition or special circumstance. These recipes are general meal ideas only; do not use calorie or macro targets as a prescription. Ask your clinician or registered dietitian to personalise portions.'
      : 'Serving sizes and macros are approximate and vary with ingredients, oil, recipes and brands. Adjust portions to hunger, preferences and progress; this is a planning aid, not a medical prescription.',
  };
}

export function buildDailyWorkoutPlan(profile: WellnessProfile, date: string) {
  const day = dailyIndex(date);
  const dayName = dayNames[day];
  const conditions = profile.medical_conditions ?? [];
  const caution = conditions.length > 0 || Boolean(profile.injuries_or_limitations?.trim()) || /pregnan|breast.?feed|postpartum|kidney|renal|heart|diabetes|eating.disorder/i.test(profile.notes || '');
  if (caution) {
    return {
      date,
      day: dayName,
      title: 'Movement check-in',
      duration_minutes: null,
      focus: 'Clinician-guided movement',
      activities: [],
      caution: 'Your profile includes a health condition, injury or special circumstance. Confirm suitable activity and intensity with your clinician or physiotherapist before following a generic plan. You can still record movement you have been cleared to do.',
    };
  }

  const weekly = [
    { focus: 'Recovery + easy walk', duration: 20, home: ['10–20 minute comfortable walk', 'Gentle mobility for hips, ankles and shoulders'], gym: ['Easy treadmill or cycle', 'Gentle mobility and stretching'] },
    { focus: 'Full-body strength A', duration: 30, home: ['Chair or bodyweight squats: 2 × 8–10', 'Incline push-ups: 2 × 8–10', 'Backpack rows: 2 × 10 each side', 'Glute bridges: 2 × 10'], gym: ['Leg press: 2 × 10', 'Machine chest press: 2 × 10', 'Seated cable row: 2 × 10', 'Hip hinge with light load: 2 × 10'] },
    { focus: 'Brisk walking + mobility', duration: 30, home: ['20–25 minute brisk walk at talk-test pace', '5 minutes comfortable mobility'], gym: ['20–25 minute treadmill or cycle at talk-test pace', '5 minutes comfortable mobility'] },
    { focus: 'Full-body strength B', duration: 30, home: ['Supported reverse lunges: 2 × 8 each side', 'Wall push-ups: 2 × 10', 'Resistance-band rows: 2 × 10', 'Bird dog: 2 × 8 each side'], gym: ['Supported split squat: 2 × 8 each side', 'Machine shoulder press: 2 × 10', 'Lat pulldown: 2 × 10', 'Dead bug: 2 × 8 each side'] },
    { focus: 'Low-impact cardio', duration: 30, home: ['25 minute comfortable-to-brisk walk', '5 minutes easy cooldown'], gym: ['25 minute bike, elliptical or treadmill', '5 minutes easy cooldown'] },
    { focus: 'Full-body strength C', duration: 30, home: ['Sit-to-stand: 2 × 10', 'Incline push-ups: 2 × 8–10', 'Hip hinge with light backpack: 2 × 10', 'Bird dog: 2 × 8 each side'], gym: ['Goblet squat to bench: 2 × 8–10', 'Chest press: 2 × 10', 'Cable row: 2 × 10', 'Glute bridge: 2 × 10'] },
    { focus: 'Rest or enjoyable activity', duration: 0, home: ['Rest, or choose a comfortable leisure walk'], gym: ['Rest, or choose a comfortable leisure activity'] },
  ];
  const selected = weekly[day];
  const useGym = profile.workout_access === 'gym' || (profile.workout_access === 'both' && profile.fitness_experience !== 'beginner');
  const walkingFirst = profile.workout_access === 'walking_first';
  const goalMessage = profile.fitness_goal === 'fat_loss'
    ? 'Fat-loss focus: combine manageable strength sessions with regular walking. Consistency and a sustainable food routine matter more than exhausting workouts.'
    : 'Focus on gradual progress, good movement quality and enough recovery.';
  return {
    date,
    day: dayName,
    title: selected.focus,
    duration_minutes: selected.duration,
    focus: profile.fitness_goal === 'fat_loss' ? 'Strength + sustainable activity for fat loss' : goalMessage,
    activities: walkingFirst ? ['Comfortable walk at a pace where you can still speak in full sentences', 'Optional gentle mobility'] : (useGym ? selected.gym : selected.home),
    caution: profile.injuries_or_limitations
      ? `Your profile notes a limitation: ${profile.injuries_or_limitations}. Skip anything that aggravates it and ask a qualified professional for substitutions.`
      : 'Start easy, use the talk test for cardio and leave a few comfortable repetitions in reserve. Stop for chest pain, faintness, unusual breathlessness or sharp pain.',
  };
}
