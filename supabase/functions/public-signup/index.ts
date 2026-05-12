import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    const payload = await req.json();
    const fullName = String(payload.fullName ?? "").trim();
    const email = String(payload.email ?? "").trim().toLowerCase();
    const password = String(payload.password ?? "");
    const phone = String(payload.phone ?? "").trim();
    const idNumber = String(payload.idNumber ?? "").trim();
    const skills = String(payload.skills ?? "Not specified").trim() || "Not specified";
    const education = String(payload.education ?? "Not specified").trim() || "Not specified";

    if (!fullName || !email || !password || !phone || !idNumber) {
      return new Response(JSON.stringify({ error: "Missing required fields." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (password.length < 8) {
      return new Response(JSON.stringify({ error: "Password must be at least 8 characters." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!/^\d{10}$/.test(phone)) {
      return new Response(JSON.stringify({ error: "Phone must be 10 digits." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!/^\d{13}$/.test(idNumber)) {
      return new Response(JSON.stringify({ error: "ID number must be 13 digits." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: existingSeeker } = await adminClient
      .from("job_seekers")
      .select("id")
      .or(`email.eq.${email},id_number.eq.${idNumber}`)
      .limit(1)
      .maybeSingle();

    if (existingSeeker) {
      return new Response(JSON.stringify({ error: "User already exists." }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: latestSeeker } = await adminClient
      .from("job_seekers")
      .select("id")
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextId = (latestSeeker?.id ?? 0) + 1;

    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (createError || !created.user) {
      return new Response(JSON.stringify({ error: createError?.message ?? "Unable to create user." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: roleError } = await adminClient
      .from("user_roles")
      .insert({ user_id: created.user.id, role: "job_seeker" });

    if (roleError) {
      await adminClient.auth.admin.deleteUser(created.user.id);
      return new Response(JSON.stringify({ error: roleError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const [name, ...rest] = fullName.split(" ");
    const surname = rest.join(" ") || "N/A";
    const { error: seekerError } = await adminClient.from("job_seekers").insert({
      id: nextId,
      name,
      surname,
      id_number: idNumber,
      email,
      phone,
      skills,
      education,
      status: "active",
    });

    if (seekerError) {
      await adminClient.from("user_roles").delete().eq("user_id", created.user.id);
      await adminClient.auth.admin.deleteUser(created.user.id);
      return new Response(JSON.stringify({ error: seekerError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
