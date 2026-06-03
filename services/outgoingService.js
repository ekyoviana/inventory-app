import { supabase } from "@/lib/supabaseClient";
import { processFIFO } from "@/lib/fifo";

export async function addOutgoingGoods(data) {
  const { product_id, jumlah } = data;

  const { data: product } = await supabase
    .from("products")
    .select("stok")
    .eq("id", product_id)
    .single();

  if (product.stok < jumlah) {
    alert("Stok tidak cukup");
    return;
  }

  let remaining = jumlah;
  let totalHPP = 0;

  const { data: batches } = await supabase
    .from("stock_batches")
    .select("*")
    .eq("product_id", product_id)
    .gt("sisa_stok", 0)
    .order("tanggal_masuk", {
      ascending: true,
    });

  for (const batch of batches) {
    if (remaining <= 0) break;

    const usedStock = Math.min(batch.sisa_stok, remaining);

    remaining -= usedStock;

    totalHPP += usedStock * batch.harga_beli;

    await supabase
      .from("stock_batches")
      .update({
        sisa_stok: batch.sisa_stok - usedStock,
      })
      .eq("id", batch.id);
  }

  await supabase.from("outgoing_goods").insert([
    {
      ...data,
      hpp: totalHPP,
    },
  ]);

  await supabase
    .from("products")
    .update({
      stok: product.stok - jumlah,
    })
    .eq("id", product_id);
}
