"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { getProducts } from "@/services/productService";
import { useLanguage } from "@/context/LanguageContext";

export default function TambahBarangMasukPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState({
    jumlah: "",
    harga_beli: "",
    supplier: "",
    tanggal_masuk: new Date().toISOString().split("T")[0],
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
  }));

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!selectedProduct) {
        alert("Pilih barang dulu");

        return;
      }

      const user = await supabase.auth.getUser();

      const { error: incomingError } = await supabase
        .from("incoming_goods")
        .insert([
          {
            product_id: selectedProduct.value,

            jumlah: Number(form.jumlah),

            harga_beli: Number(form.harga_beli),

            supplier: form.supplier,

            tanggal_masuk: form.tanggal_masuk,

            created_by: user.data.user.id,
          },
        ]);

      if (incomingError) {
        console.log(incomingError);

        alert(incomingError.message);

        return;
      }

      const { data: product, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("id", selectedProduct.value)
        .single();

      if (productError) {
        console.log(productError);

        alert(productError.message);

        return;
      }

      const newStock = product.stok + Number(form.jumlah);

      const { error: updateError } = await supabase
        .from("products")
        .update({
          stok: newStock,
        })
        .eq("id", selectedProduct.value);

      if (updateError) {
        console.log(updateError);

        alert(updateError.message);

        return;
      }

      const { error: batchError } = await supabase
        .from("stock_batches")
        .insert([
          {
            product_id: selectedProduct.value,

            jumlah_masuk: Number(form.jumlah),

            sisa_stok: Number(form.jumlah),

            harga_beli: Number(form.harga_beli),
          },
        ]);

      if (batchError) {
        console.log(batchError);

        alert(batchError.message);

        return;
      }

      alert("Barang masuk berhasil");

      router.push("/barang-masuk");
    } catch (err) {
      console.log(err);

      alert("Terjadi error");
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 max-w-3xl">
        <h1 className="text-3xl font-bold text-black mb-6">
          {t.tambahBarangMasuk}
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
            placeholder={t.jumlah}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <input
            type="number"
            name="harga_beli"
            placeholder={t.hargaBeli}
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          />

          <select
            name="supplier"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl text-black"
          >
            <option>{t.pilihSupplier}</option>

            <option>PT Indofood</option>

            <option>PT Aqua</option>
          </select>

          <input
            type="date"
            name="tanggal_masuk"
            value={form.tanggal_masuk}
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
