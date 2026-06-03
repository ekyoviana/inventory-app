"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/context/LanguageContext";

export default function EditBarangPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const params = useParams();
  const [form, setForm] = useState({
    kode_barang: "",
    nama_barang: "",
    kategori: "",
    harga_jual: "",
    stok: "",
    stok_minimum: "",
  });

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("id", params.id)
      .single();

    setForm(data);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await supabase
      .from("products")
      .update({
        kode_barang: form.kode_barang,

        nama_barang: form.nama_barang,

        kategori: form.kategori,

        harga_jual: Number(form.harga_jual),

        stok: Number(form.stok),

        stok_minimum: Number(form.stok_minimum),
      })
      .eq("id", params.id);

    alert("Barang berhasil diupdate");

    router.push("/barang");
  };

  return (
    <div
      className="
      flex
      bg-gray-50
      min-h-screen
    "
    >
      <Sidebar />

      <main
        className="
        flex-1
        p-6
        max-w-3xl
      "
      >
        <h1
          className="
          text-3xl
          font-bold
          text-black
          mb-6
        "
        >
          {t.editBarang}
        </h1>

        <form
          onSubmit={handleSubmit}
          className="
            bg-white
            p-6
            rounded-2xl
            shadow
            space-y-4
          "
        >
          <input
            type="text"
            name="kode_barang"
            value={form.kode_barang}
            onChange={handleChange}
            placeholder="
              Kode Barang
            "
            className="
              w-full
              border
              p-3
              rounded-xl
              text-black
            "
          />

          <input
            type="text"
            name="nama_barang"
            value={form.nama_barang}
            onChange={handleChange}
            placeholder="
              Nama Barang
            "
            className="
              w-full
              border
              p-3
              rounded-xl
              text-black
            "
          />

          <input
            type="text"
            name="kategori"
            value={form.kategori}
            onChange={handleChange}
            placeholder="
              Kategori
            "
            className="
              w-full
              border
              p-3
              rounded-xl
              text-black
            "
          />

          <input
            type="number"
            name="harga_jual"
            value={form.harga_jual}
            onChange={handleChange}
            placeholder="
              Harga
            "
            className="
              w-full
              border
              p-3
              rounded-xl
              text-black
            "
          />

          <button
            className="
              bg-blue-600
              text-white
              px-5
              py-3
              rounded-xl
            "
          >
            {t.perbarui}
          </button>
        </form>
      </main>
    </div>
  );
}
