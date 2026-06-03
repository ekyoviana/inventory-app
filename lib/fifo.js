import { supabase } from "./supabaseClient";

export async function processFIFO(productId, jumlahKeluar) {
  const { data: batches } = await supabase
    .from("stock_batches")
    .select("*")
    .eq("product_id", productId)
    .gt("sisa_stok", 0)
    .order("tanggal_masuk", { ascending: true });

  let remaining = jumlahKeluar;
  let totalHPP = 0;

  for (const batch of batches) {
    if (remaining <= 0) break;

    const take = Math.min(batch.sisa_stok, remaining);

    totalHPP += take * batch.harga_beli;

    remaining -= take;

    await supabase
      .from("stock_batches")
      .update({
        sisa_stok: batch.sisa_stok - take,
      })
      .eq("id", batch.id);
  }

  return totalHPP;
}
