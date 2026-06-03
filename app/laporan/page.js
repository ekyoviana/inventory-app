"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/context/LanguageContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function LaporanPage() {
  const { t } = useLanguage();

  const [incoming, setIncoming] = useState([]);

  const [outgoing, setOutgoing] = useState([]);

  const [products, setProducts] = useState([]);

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: incomingData } = await supabase
      .from("incoming_goods")
      .select(
        `
        *,
        products (
          nama_barang
        )
      `,
      )
      .order("tanggal_masuk", {
        ascending: false,
      });

    const { data: outgoingData } = await supabase
      .from("outgoing_goods")
      .select(
        `
        *,
        products (
          nama_barang
        )
      `,
      )
      .order("tanggal_keluar", {
        ascending: false,
      });

    const { data: productData } = await supabase.from("products").select("*");

    setIncoming(incomingData || []);

    setOutgoing(outgoingData || []);

    setProducts(productData || []);
  };

  // =========================
  // FILTER LOGIC
  // =========================

  const now = new Date();

  const filteredIncoming = incoming.filter((item) => {
    const date = new Date(item.tanggal_masuk);

    if (filter === "daily") {
      return date.toDateString() === now.toDateString();
    }

    if (filter === "weekly") {
      const diff = (now - date) / (1000 * 60 * 60 * 24);

      return diff <= 7;
    }

    if (filter === "monthly") {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }

    return true;
  });

  const filteredOutgoing = outgoing.filter((item) => {
    const date = new Date(item.tanggal_keluar);

    if (filter === "daily") {
      return date.toDateString() === now.toDateString();
    }

    if (filter === "weekly") {
      const diff = (now - date) / (1000 * 60 * 60 * 24);

      return diff <= 7;
    }

    if (filter === "monthly") {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }

    return true;
  });

  // =========================
  // SUMMARY
  // =========================

  const totalBarang = products.length;

  const totalStok = products.reduce((acc, item) => acc + item.stok, 0);

  // =========================
  // EXPORT PDF
  // =========================

  const exportPDF = () => {
    const doc = new jsPDF();

    // ======================
    // HEADER
    // ======================

    doc.setFontSize(20);

    doc.text("Inventory Report", 14, 20);

    doc.setFontSize(11);

    doc.text(`Tanggal: ${new Date().toLocaleDateString()}`, 14, 30);

    // ======================
    // SUMMARY
    // ======================

    doc.setFontSize(14);

    doc.text(`Total Barang: ${totalBarang}`, 14, 45);

    doc.text(`Total Stok: ${totalStok}`, 14, 55);

    // ======================
    // TABEL STOK
    // ======================

    autoTable(doc, {
      startY: 70,

      head: [["Kode", "Barang", "Kategori", "Stok", "Status"]],

      body: products.map((item) => [
        item.kode_barang,

        item.nama_barang,

        item.kategori,

        item.stok,

        item.stok <= item.stok_minimum ? "Stok Rendah" : "Aman",
      ]),
    });

    // ======================
    // RIWAYAT BARANG MASUK
    // ======================

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 15,

      head: [["Barang Masuk", "Qty", "Tanggal"]],

      body: filteredIncoming.map((item) => [
        item.products?.nama_barang,

        item.jumlah,

        item.tanggal_masuk,
      ]),
    });

    // ======================
    // RIWAYAT BARANG KELUAR
    // ======================

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 15,

      head: [["Barang Keluar", "Qty", "HPP", "Tanggal"]],

      body: filteredOutgoing.map((item) => [
        item.products?.nama_barang,

        item.jumlah,

        item.hpp,

        item.tanggal_keluar,
      ]),
    });

    // ======================

    doc.save("laporan-persediaan.pdf");
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold text-black">{t.laporan}</h1>

          <div className="flex gap-3 flex-wrap">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border p-3 rounded-xl text-black"
            >
              <option value="all">{t.semua}</option>

              <option value="daily">{t.harian}</option>

              <option value="weekly">{t.mingguan}</option>

              <option value="monthly">{t.bulanan}</option>
            </select>

            <button
              onClick={exportPDF}
              className="bg-red-500 text-white px-4 py-3 rounded-xl"
            >
              Export PDF
            </button>
          </div>
        </div>

        {/* STOK */}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex gap-6 mb-6 flex-wrap">
            <div className="bg-blue-50 px-5 py-4 rounded-xl">
              <p className="text-sm text-gray-500">{t.totalBarang}</p>

              <h3 className="text-2xl font-bold text-blue-600">
                {totalBarang}
              </h3>
            </div>

            <div className="bg-green-50 px-5 py-4 rounded-xl">
              <p className="text-sm text-gray-500">{t.totalStok}</p>

              <h3 className="text-2xl font-bold text-green-600">{totalStok}</h3>
            </div>
          </div>

          <h2 className="text-xl font-bold text-black mb-4">{t.stokSaatIni}</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left text-black">{t.barang}</th>

                  <th className="p-3 text-left text-black">{t.stok}</th>
                </tr>
              </thead>

              <tbody>
                {products.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-3 text-black">{item.nama_barang}</td>

                    <td className="p-3 text-black">{item.stok}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* BARANG MASUK */}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-xl font-bold text-black mb-4">
            {t.riwayatBarangMasuk}
          </h2>

          {filteredIncoming.map((item) => (
            <div key={item.id} className="border-b py-3">
              <p className="text-black font-medium">
                {item.products?.nama_barang}
              </p>
              <p className="text-gray-600">Qty: {item.jumlah}</p>
              <p className="text-gray-500 text-sm">
                {new Date(item.tanggal_masuk).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>{" "}
            </div>
          ))}
        </div>

        {/* BARANG KELUAR */}

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold text-black mb-4">
            {t.riwayatBarangKeluar}
          </h2>

          {filteredOutgoing.map((item) => (
            <div key={item.id} className="border-b py-3">
              <p className="text-black font-medium">
                {item.products?.nama_barang}
              </p>
              <p className="text-gray-600">Qty: {item.jumlah}</p>
              <p className="text-gray-600">
                HPP: Rp
                {item.hpp ? item.hpp.toLocaleString() : 0}
              </p>
              <p className="text-gray-500 text-sm">
                {new Date(item.tanggal_keluar).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>{" "}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
