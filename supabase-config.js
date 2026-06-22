// Madzivire Range High School — Supabase connection settings
//
// Get these two values from your Supabase project:
// Project Settings > API > Project URL, and Project API keys > anon public
//
// It is safe for this "anon" key to be visible in the website's code —
// the Row Level Security rules in schema.sql are what actually protect
// the data, not this key.

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
