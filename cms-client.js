import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.SUPABASE_CONFIG;

if (!config?.url || !config?.publishableKey) {
  throw new Error("Supabase config is missing.");
}

export const supabase = createClient(config.url, config.publishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function requireAdmin(userId) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id, created_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listProjects() {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveProject(project) {
  const { data, error } = await supabase.from("projects").upsert(project, { onConflict: "id" }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteProject(id) {
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}

export async function listArticles(category) {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("category", category)
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveArticle(article) {
  const { data, error } = await supabase.from("articles").upsert(article, { onConflict: "id" }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteArticle(id) {
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadAsset(file, folder, slug) {
  const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "bin";
  const safeSlug = (slug || "untitled").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const path = `${folder}/${safeSlug}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("portfolio-assets").upload(path, file, { upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  const { data } = supabase.storage.from("portfolio-assets").getPublicUrl(path);
  return data.publicUrl;
}
