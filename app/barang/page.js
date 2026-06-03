"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import Sidebar from "@/components/Sidebar";
import { getProducts, deleteProduct } from "@/services/productService";
import Barcode from "react-barcode";
import { useLanguage } from "@/context/LanguageContext";
import BarcodeScanner from "react-qr-barcode-scanner";

const getExpiredStatus = (date) => {
  if (!date) return "aman";

  const today = new Date();
  const expired = new Date(date);
  const diff = (expired - today) / (1000 * 60 * 60 * 24);

  if (diff < 0) return "expired";

  if (diff <= 180) return "soon";

  return "aman";
};

const formatTanggal = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const translateCategory = (kategori, lang) => {
  const categories = {
    makanan: {
      id: "Makanan",
      en: "Food",
    },
    minuman: {
      id: "Minuman",
      en: "Beverage",
    },
    alat_tulis: {
      id: "Alat Tulis",
      en: "Stationery",
    },
    elektronik: {
      id: "Elektronik",
      en: "Electronics",
    },
    sembako: {
      id: "Sembako",
      en: "Groceries",
    },
    pakaian: {
      id: "Pakaian",
      en: "Clothing",
    },
    kosmetik: {
      id: "Kosmetik",
      en: "Cosmetics",
    },
    peralatan_rumah_tangga: {
      id: "Peralatan Rumah Tangga",
      en: "Household Appliances",
    },
    kesehatan: {
      id: "Kesehatan",
      en: "Health",
    },
  };
  return categories[kategori]?.[lang] || kategori;
};

export default function BarangPage() {
  const { t, lang } = useLanguage();

  const [filter, setFilter] = useState("all");

  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await getProducts();

    if (error) {
      console.log(error);
      return;
    }

    setProducts(data);
  };

  const handleDelete = async (id) => {
    const confirmDelete = confirm("Hapus barang?");

    if (!confirmDelete) return;

    await deleteProduct(id);

    fetchProducts();
  };

  const filteredProducts = [...products].filter((item) => {
    if (filter === "lowStock") {
      return item.stok <= item.stok_minimum;
    }

    if (filter === "expired") {
      return getExpiredStatus(item.tanggal_kadaluarsa) !== "aman";
    }

    return true;
  });

  if (filter === "az") {
    filteredProducts.sort((a, b) => a.nama_barang.localeCompare(b.nama_barang));
  }

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-black">{t.dataBarang}</h1>

          <Link
            href="/barang/tambah"
            className="bg-blue-600 text-white px-4 py-2 rounded-xl"
          >
            {t.tambahBarang}
          </Link>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="
    border
    p-3
    rounded-xl
    text-black
  "
        >
          <option value="all">{t.semua}</option>

          <option value="az">{t.az}</option>

          <option value="lowStock">{t.stokRendah}</option>

          <option value="expired">{t.kadaluarsa}</option>
        </select>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 text-gray-800 uppercase text-sm">
                <tr>
                  <th className="text-left p-4">{t.kode}</th>
                  <th className="text-left p-4">{t.namaBarang}</th>
                  <th className="text-left p-4">{t.gambar}</th>
                  <th className="text-left p-4">{t.barcode}</th>
                  <th className="text-left p-4">{t.kategori}</th>
                  <th className="text-left p-4">{t.satuan}</th>
                  <th className="text-left p-4">{t.stok}</th>
                  <th className="text-left p-4">{t.harga}</th>
                  <th className="text-left p-4">{t.status}</th>
                  <th className="p-4 text-left text-gray-700">
                    {t.kadaluarsa}
                  </th>
                  <th className="text-left p-4">{t.aksi}</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-t">
                    <td className="p-4 text-black">{product.kode_barang}</td>

                    <td className="p-4 text-black font-medium">
                      {product.nama_barang}
                    </td>

                    <td className="p-4">
                      {product.image_text ? (
                        <img
                          src={product.image_text}
                          alt={product.nama_barang}
                          className="
    w-32
    h-32
    object-cover
    rounded-lg
    border
  "
                        />
                      ) : (
                        <span className="text-gray-400">
                          {t.tidakAdaGambar}
                        </span>
                      )}
                    </td>

                    <td>
                      <Barcode
                        value={product.barcode}
                        width={1}
                        height={40}
                        fontSize={12}
                      />
                    </td>

                    <td className="p-4 text-gray-700">
                      {translateCategory(product.kategori, lang)}
                    </td>

                    <td className="p-4 text-black">{product.satuan}</td>

                    <td className="p-4 text-black">{product.stok}</td>

                    <td className="p-4 text-black">Rp {product.harga_jual}</td>

                    <td className="p-4">
                      {product.stok <= product.stok_minimum ? (
                        <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs">
                          {t.stokRendah}
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs">
                          {t.aman}
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {getExpiredStatus(product.tanggal_kadaluarsa) ===
                      "expired" ? (
                        <span
                          className="
        bg-red-100
        text-red-600
        px-3
        py-1
        rounded-full
        text-xs
        font-medium
      "
                        >
                          {t.kadaluarsaSejak}{" "}
                          {formatTanggal(product.tanggal_kadaluarsa)}
                        </span>
                      ) : getExpiredStatus(product.tanggal_kadaluarsa) ===
                        "soon" ? (
                        <span
                          className="
        bg-yellow-100
        text-yellow-700
        px-3
        py-1
        rounded-full
        text-xs
        font-medium
      "
                        >
                          {t.segeraKadaluarsa}{" "}
                          {formatTanggal(product.tanggal_kadaluarsa)}
                        </span>
                      ) : (
                        <span
                          className="
        bg-green-100
        text-green-600
        px-3
        py-1
        rounded-full
        text-xs
        font-medium
      "
                        >
                          {t.amanSampai}{" "}
                          {formatTanggal(product.tanggal_kadaluarsa)}
                        </span>
                      )}
                    </td>

                    <td className="p-4 flex gap-2">
                      <Link
                        href={`/barang/edit/${product.id}`}
                        className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-sm"
                      >
                        {t.edit}
                      </Link>

                      <button
                        onClick={() => handleDelete(product.id)}
                        className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-sm"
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
