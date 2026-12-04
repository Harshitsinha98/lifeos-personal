import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Dashboard } from '@/components/dashboard';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await (supabase as any).from('health_profiles').select('full_name, fitness_goal, workout_access').eq('user_id', user.id).maybeSingle();
  if (!profile) redirect('/onboarding');
  return <Dashboard name={profile.full_name || user.email || 'Harshit'} />;
}
