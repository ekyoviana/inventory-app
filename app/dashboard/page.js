"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Sidebar from "@/components/Sidebar";
import DashboardCard from "@/components/DashboardCard";
import { useLanguage } from "@/context/LanguageContext";

export default function DashboardPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBarang: 0,
    totalStok: 0,
    stokMinimum: 0,
    kadaluarsa: 0,
    barangMasukHariIni: 0,
    barangKeluarHariIni: 0,
  });

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
    }
  };

  const getExpiredStatus = (date) => {
    if (!date) return false;

    const today = new Date();

    const expired = new Date(date);

    const diff = (expired - today) / (1000 * 60 * 60 * 24);

    return diff <= 180;
  };

  const fetchDashboard = async () => {
    // ambil semua products

    const { data: products } = await supabase.from("products").select("*");

    // total barang

    const totalBarang = products.length;

    // total stok

    const totalStok = products.reduce((acc, item) => acc + item.stok, 0);

    // stok minimum

    const stokMinimum = products.filter(
      (item) => item.stok <= item.stok_minimum,
    ).length;

    // kadaluarsa

    const kadaluarsa = products.filter((item) =>
      getExpiredStatus(item.tanggal_kadaluarsa),
    ).length;

    // tanggal hari ini

    const today = new Date().toISOString().split("T")[0];

    // barang masuk hari ini

    const { data: incoming } = await supabase
      .from("incoming_goods")
      .select("*")
      .eq("tanggal_masuk", today);

    // barang keluar hari ini

    const { data: outgoing } = await supabase
      .from("outgoing_goods")
      .select("*")
      .eq("tanggal_keluar", today);

    setStats({
      totalBarang,

      totalStok,

      stokMinimum,

      kadaluarsa,

      barangMasukHariIni: incoming.length,

      barangKeluarHariIni: outgoing.length,
    });
  };

  useEffect(() => {
    checkUser();

    fetchDashboard();
  }, []);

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
      "
      >
        <h1
          className="
          text-3xl
          font-bold
          mb-6
          text-black
        "
        >
          {t.dashboard}
        </h1>

        <div
          className="
          grid
          md:grid-cols-3
          xl:grid-cols-6
          gap-4
        "
        >
          <DashboardCard title={t.totalBarang} value={stats.totalBarang} />

          <DashboardCard title={t.totalStok} value={stats.totalStok} />

          <DashboardCard
            title={t.stokMinimum}
            value={stats.stokMinimum}
            warning
          />

          <DashboardCard
            title={t.kadaluarsa}
            value={stats.kadaluarsa}
            warning
          />

          <DashboardCard
            title={t.barangMasukHariIni}
            value={stats.barangMasukHariIni}
          />

          <DashboardCard
            title={t.barangKeluarHariIni}
            value={stats.barangKeluarHariIni}
          />
        </div>
      </main>
    </div>
  );
}
