import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CoachClient } from '@/components/coach-client';

export default async function CoachPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await (supabase as any).from('health_profiles').select('full_name').eq('user_id', user.id).maybeSingle();
  if (!profile) redirect('/onboarding');
  return <CoachClient name={profile.full_name} />;
}
