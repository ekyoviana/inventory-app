"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import {
  FiBox,
  FiHome,
  FiLogOut,
  FiArchive,
  FiClipboard,
  FiLayers,
} from "react-icons/fi";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function Sidebar() {
  const { t } = useLanguage();
  const router = useRouter();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };
  const { lang, changeLanguage } = useLanguage();

  return (
    <aside className="w-64 min-h-screen bg-white shadow-xl p-5 border-r relative">
      {/* Logo */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-blue-600">Inventory System</h1>

        <p className="text-sm text-gray-500 mt-1">Sistem Persediaan Barang</p>
      </div>

      {/* Menu */}

      <div className="mb-6">
        <select
          value={lang}
          onChange={(e) => changeLanguage(e.target.value)}
          className="w-full border p-3 rounded-xl text-black"
        >
          <option value="id">Indonesia</option>

          <option value="en">English</option>
        </select>
      </div>

      <nav className="space-y-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 p-3 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
        >
          <FiHome size={20} />
          {t.dashboard}
        </Link>

        <Link
          href="/barang"
          className="flex items-center gap-3 p-3 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
        >
          <FiBox size={20} />
          {t.dataBarang}
        </Link>

        <Link
          href="/barang-masuk"
          className="flex items-center gap-3 p-3 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
        >
          <FiArchive size={20} />
          {t.barangMasuk}
        </Link>

        <Link
          href="/barang-keluar"
          className="flex items-center gap-3 p-3 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
        >
          <FiLayers size={20} />
          {t.barangKeluar}
        </Link>

        <Link
          href="/laporan"
          className="flex items-center gap-3 p-3 rounded-xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
        >
          <FiClipboard size={20} />
          {t.laporan}
        </Link>
      </nav>

      {/* Logout */}
      <div className="absolute bottom-5 left-5 right-5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 p-3 rounded-xl hover:bg-red-100 transition"
        >
          <FiLogOut />
          {t.logout}
        </button>
      </div>
    </aside>
  );
}
