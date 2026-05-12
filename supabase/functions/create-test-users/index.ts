import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const testUsers = [
  { email: "admin@jerms.gov.za", password: "Admin123!", fullName: "Gov. Admin", role: "admin" },
  { email: "alice.mokoena@email.com", password: "Alice123!", fullName: "Alice Mokoena", role: "job_seeker" },
  { email: "brian.nkosi@email.com", password: "Brian123!", fullName: "Brian Nkosi", role: "job_seeker" },
  { email: "cynthia.pillay@email.com", password: "Cynthi12!", fullName: "Cynthia Pillay", role: "job_seeker" },
  { email: "david.smith@email.com", password: "David123!", fullName: "David Smith", role: "job_seeker" },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const results = [];
  const { data: listedUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) {
    return new Response(JSON.stringify({ error: listError.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  for (const user of testUsers) {
    const existing = listedUsers?.users?.find((u) => u.email === user.email);

    if (existing) {
      // Keep credentials in sync when rerunning seed against a new/changed project.
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
        password: user.password,
        email_confirm: true,
        user_metadata: { full_name: user.fullName },
      });
      if (updateError) {
        results.push({ email: user.email, status: "exists but password update failed", error: updateError.message });
        continue;
      }

      const { error: deleteRoleError } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", existing.id);
      if (deleteRoleError) {
        results.push({ email: user.email, status: "exists but role reset failed", error: deleteRoleError.message });
        continue;
      }

      const { error: insertRoleError } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: existing.id, role: user.role });
      if (insertRoleError) {
        results.push({ email: user.email, status: "exists but role assignment failed", error: insertRoleError.message });
        continue;
      }

      results.push({ email: user.email, status: "updated", role: user.role });
      continue;
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: { full_name: user.fullName },
    });

    if (error) {
      results.push({ email: user.email, status: "error", error: error.message });
      continue;
    }

    // Assign role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: data.user.id, role: user.role });

    if (roleError) {
      results.push({ email: user.email, status: "created but role failed", error: roleError.message });
    } else {
      results.push({ email: user.email, status: "created", role: user.role });
    }
  }

  return new Response(JSON.stringify({ results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
