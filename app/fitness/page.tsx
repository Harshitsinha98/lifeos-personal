import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { FitnessClient } from '@/components/fitness-client';

export default async function FitnessPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await (supabase as any).from('health_profiles').select('full_name, medical_conditions, medications, injuries_or_limitations, fitness_experience, workout_access, fitness_goal').eq('user_id', user.id).maybeSingle();
  if (!profile) redirect('/onboarding');
  return <FitnessClient name={profile.full_name} medicalConditions={[...(profile.medical_conditions || []), ...(profile.medications ? ['reported_medication'] : []), ...(profile.injuries_or_limitations ? ['reported_injury_or_limit'] : [])]} experience={profile.fitness_experience} workoutAccess={profile.workout_access} fitnessGoal={profile.fitness_goal} />;
}
