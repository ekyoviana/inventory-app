export function canAccess(role, page) {
  const permissions = {
    admin: ["dashboard", "barang", "barang-masuk", "barang-keluar", "laporan"],

    gudang: ["dashboard", "barang", "barang-masuk", "barang-keluar"],

    keuangan: ["dashboard", "laporan"],
  };

  return permissions[role]?.includes(page);
}
