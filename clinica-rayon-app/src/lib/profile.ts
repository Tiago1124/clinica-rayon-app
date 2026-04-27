import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/lib/types";

type ProfileRow = {
  id: string;
  full_name: string;
  role: "asesor" | "gerente";
  phone: string | null;
  branch_name: string;
};

export async function getCurrentProfile(): Promise<UserProfile | null> {
  if (!hasSupabaseEnv()) {
    return {
      id: "demo-asesor",
      fullName: "Andrea Ruiz",
      role: "asesor",
      phone: "3170000000",
      branchName: "Sede Roosevelt",
      email: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role, phone, branch_name")
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    role: data.role,
    phone: data.phone,
    branchName: data.branch_name,
    email: user.email ?? null,
  };
}
