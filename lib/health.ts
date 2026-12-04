export type ProfileForTargets = {
  age: number;
  sex: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  height_cm: number;
  current_weight_kg: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'high';
  medical_conditions?: string[];
};

const activityFactors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
} as const;

/** A screening-level estimate, not a prescription or medical assessment. */
export function estimateEnergy(profile: ProfileForTargets) {
  const { age, sex, height_cm, current_weight_kg, activity_level } = profile;
  if (sex === 'other' || sex === 'prefer_not_to_say') return null;
  const bmr = 10 * current_weight_kg + 6.25 * height_cm - 5 * age + (sex === 'male' ? 5 : -161);
  const maintenance = Math.round(bmr * activityFactors[activity_level]);
  const hasConditions = Boolean(profile.medical_conditions?.length);
  return {
    bmr: Math.round(bmr),
    maintenance_calories: maintenance,
    // For body recomposition, begin near estimated maintenance rather than imposing a deficit.
    suggested_calorie_range: [Math.round(maintenance * 0.95), Math.round(maintenance * 1.05)],
    protein_range_g: hasConditions ? null : [
      Math.round(current_weight_kg * 1.6),
      Math.round(current_weight_kg * 2.0),
    ],
    requires_clinician_review: hasConditions,
    note: hasConditions
      ? 'A medical condition was reported. Do not use generic calorie or protein targets; review these with your clinician or registered dietitian.'
      : 'Estimates use a standard equation and self-reported activity. Review for 2–3 weeks alongside weight, waist, training performance and energy; adjust cautiously.',
  };
}
