import { supabase } from "@/lib/supabaseClient";

export async function getProducts() {
  return await supabase.from("products").select("*").order("created_at", {
    ascending: false,
  });
}

export async function addProduct(data) {
  return await supabase.from("products").insert([data]);
}

export async function updateProduct(id, data) {
  return await supabase.from("products").update(data).eq("id", id);
}

export async function deleteProduct(id) {
  return await supabase.from("products").delete().eq("id", id);
}
