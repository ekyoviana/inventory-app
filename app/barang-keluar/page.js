"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/context/LanguageContext";

export default function BarangKeluarPage() {
  const [dataKeluar, setDataKeluar] = useState([]);
  const { t } = useLanguage();

  useEffect(() => {
    fetchBarangKeluar();
  }, []);

  const fetchBarangKeluar = async () => {
    const { data, error } = await supabase
      .from("outgoing_goods")
      .select(
        `
          *,
          products (
            nama_barang
          )
        `,
      )
      .order("tanggal_keluar", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    setDataKeluar(data);
  };

  const handleDelete = async (item) => {
    const confirmDelete = confirm("Hapus transaksi?");

    if (!confirmDelete) return;

    const { data: product } = await supabase
      .from("products")
      .select("*")
      .eq("id", item.product_id)
      .single();

    // stok dikembalikan

    await supabase
      .from("products")
      .update({
        stok: product.stok + item.jumlah,
      })
      .eq("id", item.product_id);

    // hapus transaksi

    await supabase.from("outgoing_goods").delete().eq("id", item.id);

    alert("Transaksi dihapus");

    fetchBarangKeluar();
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-black">{t.barangKeluar}</h1>

          <Link
            href="/barang-keluar/tambah"
            className="bg-blue-600 text-white px-5 py-3 rounded-xl"
          >
            {t.tambahBarangKeluar}
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 text-gray-800">
                <tr>
                  <th className="p-4 text-left">{t.barang}</th>
                  <th className="p-4 text-left">{t.jumlah}</th>
                  <th className="p-4 text-left">{t.jenisKeluar}</th>
                  <th className="p-4 text-left">{t.tanggal}</th>
                  <th className="p-4 text-left">{t.aksi}</th>
                </tr>
              </thead>

              <tbody>
                {dataKeluar.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="p-4 text-black">
                      {item.products?.nama_barang}
                    </td>

                    <td className="p-4 text-black">{item.jumlah}</td>

                    <td className="p-4 text-black">{item.jenis_keluar}</td>

                    <td className="p-4 text-black">{item.tanggal_keluar}</td>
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
