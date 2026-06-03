"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { addProduct } from "@/services/productService";
import { useLanguage } from "@/context/LanguageContext";
import { categories } from "@/src/constants/categories";

export default function TambahBarangPage() {
  const [image, setImage] = useState(null);
  const router = useRouter();
  const { t, lang } = useLanguage();

  const [form, setForm] = useState({
    kode_barang: "",
    nama_barang: "",
    barcode: "",
    kategori: "",
    harga_jual: "",
    stok: "",
    stok_minimum: "",
    stok_maksimum: "",
    satuan: "",
    tanggal_kadaluarsa: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let imageUrl = "";

    if (image) {
      const fileName = `${Date.now()}-${image.name}`;

      const { data, error } = await supabase.storage
        .from("product-images")
        .upload(fileName, image);

      console.log("UPLOAD:", data);
      console.log("ERROR:", error);

      if (error) {
        alert(error.message);
        return;
      }

      imageUrl = supabase.storage.from("product-images").getPublicUrl(fileName)
        .data.publicUrl;
    }

    const user = await supabase.auth.getUser();

    console.log("IMAGE URL:", imageUrl);
    console.log({
      image_text: imageUrl,
    });

    const { error } = await supabase.from("products").insert([
      {
        kode_barang: form.kode_barang,
        nama_barang: form.nama_barang,
        barcode: form.barcode,
        kategori: form.kategori,
        satuan: form.satuan,
        harga_jual: Number(form.harga_jual),
        stok: Number(form.stok),
        stok_minimum: Number(form.stok_minimum),
        stok_maksimum: Number(form.stok_maksimum),
        tanggal_kadaluarsa: form.tanggal_kadaluarsa,
        image_text: imageUrl,
        created_by: user.data.user.id,
      },
    ]);

    if (error) {
      console.log(error);

      alert(error.message);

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
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="text"
            name="barcode"
            placeholder={t.barcode}
            value={form.barcode}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <select
            name="kategori"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          >
            <option value="">{t.pilihKategori}</option>

            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {lang === "id" ? item.id : item.en}
              </option>
            ))}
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

          <select
            name="satuan"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          >
            <option value="">{t.pilihSatuan}</option>
            <option value="Pcs">Pcs</option>
            <option value="Kg">Kg</option>
            <option value="Liter">Liter</option>
            <option value="Box">Box</option>
            <option value="Pack">Pack</option>
          </select>

          <input
            type="number"
            name="stok_minimum"
            placeholder={t.stokMinimum}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="number"
            name="stok_maksimum"
            placeholder={t.stokMaksimum}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="date"
            name="tanggal_kadaluarsa"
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
