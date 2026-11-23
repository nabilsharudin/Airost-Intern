import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { hasSupabaseConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function OnboardingPage() {
  if (!hasSupabaseConfig()) redirect("/dashboard");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("users")
    .select("id,email,role,full_name,onboarding_completed_at")
    .eq("id", user.id)
    .single();

  if (error) throw new Error(`Could not load your profile: ${error.message}`);
  const profile = data as Profile;
  if (profile.onboarding_completed_at) redirect("/dashboard");

  return <OnboardingFlow profile={profile} />;
}
