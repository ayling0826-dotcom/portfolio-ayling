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

export async function readPublishedArticles({ category = "knowledge" } = {}) {
  let query = supabase
    .from("articles")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false });
  if (category) query = query.eq("category", category);
  return query;
}

export async function readPublishedArticleBySlug(slug, category = "knowledge") {
  let query = supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .limit(1);
  if (category) query = query.eq("category", category);
  return query.maybeSingle();
}

export async function readPublishedProjects({ featuredOnly = false } = {}) {
  let query = supabase.from("projects").select("*").eq("status", "published").order("sort_order", { ascending: true, nullsFirst: false }).order("updated_at", { ascending: false });
  if (featuredOnly) query = query.eq("is_featured", true);
  return query;
}

export async function readProjectBySlug(slug) {
  return supabase.from("projects").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
}
