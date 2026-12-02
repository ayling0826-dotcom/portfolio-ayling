import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.SUPABASE_CONFIG;

if (!config?.url || !config?.publishableKey) {
  throw new Error("Supabase config is missing.");
}

export const supabase = createClient(config.url, config.publishableKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export async function readProjects() {
  return supabase.from("projects").select("*").limit(5);
}

export async function readArticles() {
  return supabase.from("articles").select("*").limit(5);
}
