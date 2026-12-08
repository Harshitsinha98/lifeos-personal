export type ProfileForTargets = {
  age: number;
  sex: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  height_cm: number;
  current_weight_kg: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'high';
  fitness_goal?: 'body_recomposition' | 'fat_loss' | 'muscle_gain' | 'general_fitness';
  target_weight_kg?: number | null;
  medical_conditions?: string[];
};

const activityFactors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
} as const;

/** A screening-level estimate for generally healthy adults, not a prescription. */
export function estimateEnergy(profile: ProfileForTargets) {
  const { age, sex, height_cm, current_weight_kg, activity_level } = profile;
  if (sex === 'other' || sex === 'prefer_not_to_say') return null;

  const bmr = 10 * current_weight_kg + 6.25 * height_cm - 5 * age + (sex === 'male' ? 5 : -161);
  const maintenance = Math.round(bmr * activityFactors[activity_level]);
  const bmi = current_weight_kg / Math.pow(height_cm / 100, 2);
  const hasConditions = Boolean(profile.medical_conditions?.length);
  const lowBmi = bmi < 18.5;

  if (hasConditions || lowBmi) {
    return {
      bmr: Math.round(bmr),
      maintenance_calories: maintenance,
      suggested_calorie_range: null,
      protein_range_g: null,
      requires_clinician_review: true,
      note: lowBmi
        ? 'Your calculated BMI is below the usual healthy range. LifeOS will not suggest a weight-loss calorie target; discuss nutrition and goals with a qualified clinician.'
        : 'A health condition was reported. LifeOS will not set a generic calorie or protein target; ask your clinician or registered dietitian to individualise portions and macros.',
    };
  }

  const goal = profile.fitness_goal ?? 'body_recomposition';
  let lowerFactor = 0.95;
  let upperFactor = 1.05;
  if (goal === 'fat_loss') {
    lowerFactor = 0.88;
    upperFactor = 0.92;
  } else if (goal === 'muscle_gain') {
    lowerFactor = 1.03;
    upperFactor = 1.08;
  }

  const suggested = [Math.round(maintenance * lowerFactor), Math.round(maintenance * upperFactor)] as [number, number];
  const protein = [
    Math.round(current_weight_kg * 1.2),
    Math.round(current_weight_kg * 1.6),
  ] as [number, number];

  return {
    bmr: Math.round(bmr),
    maintenance_calories: maintenance,
    suggested_calorie_range: suggested,
    protein_range_g: protein,
    requires_clinician_review: false,
    note: goal === 'fat_loss'
      ? 'This is a modest starting estimate for gradual fat loss, not a guaranteed target. Review energy, hunger, strength and weight trends over several weeks; avoid crash dieting.'
      : 'This is an indicative estimate from a standard equation and self-reported activity. Review it against real-world trends; portions and needs vary.',
  };
}
