import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { NutritionClient } from '@/components/nutrition-client';

export default async function NutritionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await (supabase as any).from('health_profiles').select('full_name').eq('user_id', user.id).maybeSingle();
  if (!profile) redirect('/onboarding');
  return <NutritionClient name={profile.full_name} />;
}
