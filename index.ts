// Supabase Edge Function: bulk-import-students
//
// This runs on Supabase's servers, NOT in the browser. It is the only
// place the service_role key is used — that key can bypass every
// security rule in the database, so it must never appear in website
// code that visitors can view.
//
// What it does, for each row sent to it:
//   1. Confirms the caller is logged in AND has role = 'admin'.
//   2. Looks up the class by name.
//   3. Creates a real login account (Supabase Auth user) with a
//      random temporary password.
//   4. Inserts the matching profiles row with role = 'student'.
//   5. Returns the temp password so the office can hand it to the
//      student/parent — it is only ever shown this one time.
//
// Deploy with: supabase functions deploy bulk-import-students
// (see PORTAL-SETUP.md for full steps)

// Local vendor module -- download the Supabase JS ESM build and place it at /vendor/supabase-js.mjs
import { createClient } from "../../../vendor/supabase-js.mjs";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function randomTempPassword() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `MRHS-${num}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Missing authorization header." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

    // Client scoped to whoever is calling this, used only to verify identity.
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userError } = await callerClient.auth.getUser();
    if (userError || !userData?.user) {
      return jsonResponse({ error: "Invalid or expired session. Please sign in again." }, 401);
    }

    const { data: callerProfile } = await callerClient
      .from("profiles")
      .select("role")
      .eq("id", userData.user.id)
      .single();

    if (!callerProfile || callerProfile.role !== "admin") {
      return jsonResponse({ error: "Only admin accounts can bulk import students." }, 403);
    }

    const body = await req.json();
    const students = body.students;

    if (!Array.isArray(students) || students.length === 0) {
      return jsonResponse({ error: "No student rows were provided." }, 400);
    }
    if (students.length > 500) {
      return jsonResponse({ error: "Please import in batches of 500 or fewer." }, 400);
    }

    // Privileged client — only ever used server-side, after the admin
    // check above. Never expose this key anywhere in the website.
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: classes } = await adminClient.from("classes").select("id, name");
    const classByName = {};
    (classes || []).forEach((c) => {
      classByName[c.name.trim().toLowerCase()] = c.id;
    });

    const results = [];

    for (const row of students) {
      const fullName = (row.full_name || "").trim();
      const email = (row.email || "").trim().toLowerCase();
      const admissionNumber = (row.admission_number || "").trim();
      const className = (row.class_name || "").trim();

      if (!fullName || !email) {
        results.push({ email, full_name: fullName, status: "error", message: "Missing name or email." });
        continue;
      }

      let classId = null;
      if (className) {
        classId = classByName[className.toLowerCase()];
        if (!classId) {
          results.push({ email, full_name: fullName, status: "error", message: `Unknown class "${className}".` });
          continue;
        }
      }

      const tempPassword = randomTempPassword();

      const { data: created, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
      });

      if (createError) {
        results.push({ email, full_name: fullName, status: "error", message: createError.message });
        continue;
      }

      const { error: profileError } = await adminClient.from("profiles").insert({
        id: created.user.id,
        full_name: fullName,
        role: "student",
        class_id: classId,
        admission_number: admissionNumber || null,
      });

      if (profileError) {
        results.push({ email, full_name: fullName, status: "error", message: profileError.message });
        continue;
      }

      results.push({ email, full_name: fullName, status: "created", temp_password: tempPassword });
    }

    return jsonResponse({ results }, 200);
  } catch (err) {
    return jsonResponse({ error: err.message || "Unexpected error." }, 500);
  }
});

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
