import { supabase } from "@/lib/supabaseClient";

export async function uploadImage(file) {
  const fileName = Date.now() + file.name;

  const { error } = await supabase.storage
    .from("products")
    .upload(fileName, file);

  if (error) {
    console.log(error);
    return null;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("products").getPublicUrl(fileName);

  return publicUrl;
}
