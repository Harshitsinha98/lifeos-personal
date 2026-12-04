import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { OnboardingForm } from '@/components/onboarding-form';

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await (supabase as any).from('health_profiles').select('*').eq('user_id', user.id).maybeSingle();
  return <OnboardingForm initialProfile={profile} suggestedName={user.user_metadata?.full_name || ''} />;
}
