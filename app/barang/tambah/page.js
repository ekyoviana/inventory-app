"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { addProduct } from "@/services/productService";
import { useLanguage } from "@/context/LanguageContext";

export default function TambahBarangPage() {
  const router = useRouter();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    kode_barang: "",
    nama_barang: "",
    kategori: "",
    harga_jual: "",
    stok: "",
    stok_minimum: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const user = await supabase.auth.getUser();

    const { error } = await supabase.from("products").insert([
      {
        ...form,
        created_by: user.data.user.id,
      },
    ]);

    if (error) {
      console.log(error);
      alert("Gagal tambah barang");
      return;
    }

    alert("Berhasil tambah barang");

    router.push("/barang");
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 max-w-3xl">
        <h1 className="text-3xl font-bold text-black mb-6">{t.tambahBarang}</h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow space-y-4"
        >
          <input
            type="text"
            name="kode_barang"
            placeholder={t.kodeBarang}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="text"
            name="nama_barang"
            placeholder={t.namaBarang}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="file"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="text"
            name="barcode"
            placeholder={t.barcode}
            className="w-full border p-3 rounded-xl text-black"
          />

          <select
            name="kategori"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          >
            <option value="">{t.pilihKatgori}</option>

            <option value="Makanan">Makanan</option>

            <option value="Minuman">Minuman</option>

            <option value="Alat Tulis">Alat Tulis</option>

            <option value="Elektronik">Elektronik</option>
          </select>

          <input
            type="number"
            name="harga_jual"
            placeholder={t.hargaJual}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="number"
            name="stok"
            placeholder={t.stok}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="number"
            name="stok_minimum"
            placeholder={t.stokMinimum}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <button className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700">
            {t.simpan}
          </button>
        </form>
      </main>
    </div>
  );
}
