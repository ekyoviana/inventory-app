import { supabase } from "@/lib/supabaseClient";

export async function addIncomingGoods(data) {
  const { product_id, jumlah, harga_beli, supplier } = data;

  await supabase.from("incoming_goods").insert([data]);

  await supabase.from("stock_batches").insert([
    {
      product_id,
      jumlah_masuk: jumlah,
      sisa_stok: jumlah,
      harga_beli,
    },
  ]);

  const { data: product } = await supabase
    .from("products")
    .select("stok")
    .eq("id", product_id)
    .single();

  const newStock = product.stok + Number(jumlah);

  await supabase
    .from("products")
    .update({ stok: newStock })
    .eq("id", product_id);
}
