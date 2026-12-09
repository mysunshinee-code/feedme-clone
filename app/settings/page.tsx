import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/auth/profile-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "설정 · feedme" };

export default async function SettingsPage() {
  const supabase = await createClient();
  // getUser() asks the Auth server, so the identity is verified, not just decoded.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fsettings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", user.id)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">설정</h1>
      <ProfileForm
        email={profile?.email ?? user.email ?? ""}
        displayName={profile?.display_name ?? ""}
        userId={user.id}
      />
    </main>
  );
}
