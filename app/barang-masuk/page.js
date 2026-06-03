"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/context/LanguageContext";

export default function BarangMasukPage() {
  const [dataMasuk, setDataMasuk] = useState([]);
  const { t } = useLanguage();

  useEffect(() => {
    fetchBarangMasuk();
  }, []);

  const fetchBarangMasuk = async () => {
    const { data, error } = await supabase
      .from("incoming_goods")
      .select(
        `
          *,
          products (
            nama_barang
          )
        `,
      )
      .order("tanggal_masuk", { ascending: false });

    if (error) {
      console.log(error);

      return;
    }

    setDataMasuk(data);
  };

  const handleDelete = async (item) => {
    const confirmDelete = confirm("Hapus transaksi?");

    if (!confirmDelete) return;

    // ambil produk

    const { data: product } = await supabase
      .from("products")
      .select("*")
      .eq("id", item.product_id)
      .single();

    // kembalikan stok

    await supabase
      .from("products")
      .update({
        stok: product.stok - item.jumlah,
      })
      .eq("id", item.product_id);

    // hapus transaksi

    await supabase.from("incoming_goods").delete().eq("id", item.id);

    // hapus batch FIFO

    await supabase
      .from("stock_batches")
      .delete()
      .eq("product_id", item.product_id)
      .eq("jumlah_masuk", item.jumlah);

    alert("Transaksi dihapus");

    fetchBarangMasuk();
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-black">{t.barangMasuk}</h1>

          <Link
            href="/barang-masuk/tambah"
            className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
          >
            {t.tambahBarangMasuk}
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 text-gray-800">
                <tr>
                  <th className="p-4 text-left">{t.barang}</th>
                  <th className="p-4 text-left">{t.jumlah}</th>
                  <th className="p-4 text-left">{t.supplier}</th>
                  <th className="p-4 text-left">{t.hargaBeli}</th>
                  <th className="p-4 text-left">{t.tanggal}</th>
                  <th className="p-4 text-left text-gray-700">{t.aksi}</th>
                </tr>
              </thead>

              <tbody>
                {dataMasuk.length > 0 ? (
                  dataMasuk.map((item) => (
                    <tr key={item.id} className="border-t hover:bg-gray-50">
                      <td className="p-4 text-black">
                        {item.products?.nama_barang}
                      </td>

                      <td className="p-4 text-black">{item.jumlah}</td>

                      <td className="p-4 text-black">{item.supplier}</td>

                      <td className="p-4 text-black">Rp {item.harga_beli}</td>

                      <td className="p-4 text-black">{item.tanggal_masuk}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleDelete(item)}
                          className="
      bg-red-500
      hover:bg-red-600
      text-white
      px-4
      py-2
      rounded-xl
      text-sm
    "
                        >
                          {t.hapus}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center p-6 text-gray-500">
                      {t.belumAdaTransaksi}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
