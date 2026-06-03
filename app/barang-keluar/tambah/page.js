"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { getProducts } from "@/services/productService";
import { useLanguage } from "@/context/LanguageContext";
import { addOutgoingGoods } from "@/services/outgoingService";

export default function TambahBarangKeluarPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const { t } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState({
    jumlah: "",

    jenis_keluar: "Penjualan",

    tanggal_keluar: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data } = await getProducts();

    setProducts(data);
  };

  const productOptions = products.map((item) => ({
    value: item.id,
    label: item.nama_barang,
    stok: item.stok,
  }));

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct) {
      alert("Pilih barang dulu");
      return;
    }

    try {
      await addOutgoingGoods({
        product_id: selectedProduct.value,

        jumlah: Number(form.jumlah),

        jenis_keluar: form.jenis_keluar,

        tanggal_keluar: form.tanggal_keluar,
      });

      alert("Barang keluar berhasil");

      router.push("/barang-keluar");
    } catch (error) {
      console.log(error);

      alert("Terjadi kesalahan");
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 max-w-3xl">
        <h1 className="text-3xl font-bold text-black mb-6">
          {t.tambahBarangKeluar}
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow space-y-4"
        >
          <div>
            <label className="text-black font-medium">{t.pilihBarang}</label>

            <Select
              options={productOptions}
              onChange={setSelectedProduct}
              styles={{
                control: (base) => ({
                  ...base,
                  padding: "6px",
                  borderRadius: "12px",
                }),

                singleValue: (base) => ({
                  ...base,
                  color: "black",
                }),

                option: (base, state) => ({
                  ...base,
                  color: "black",
                  backgroundColor: state.isFocused ? "#DBEAFE" : "white",
                }),

                menu: (base) => ({
                  ...base,
                  zIndex: 9999,
                }),
              }}
            />
          </div>

          <input
            type="number"
            name="jumlah"
            placeholder={t.jumlahKeluar}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <select
            name="jenis_keluar"
            value={form.jenis_keluar}
            onChange={handleChange}
            className="
    w-full
    border
    p-3
    rounded-xl
    text-black
  "
          >
            <option value="penjualan">{t.penjualan}</option>

            <option value="rusak">{t.rusak}</option>

            <option value="retur">{t.retur}</option>

            <option value="expired">{t.kadaluarsa}</option>
          </select>

          <input
            type="date"
            name="tanggal_keluar"
            value={form.tanggal_keluar}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <button className="bg-blue-600 text-white px-5 py-3 rounded-xl">
            {t.simpan}
          </button>
        </form>
      </main>
    </div>
  );
}
