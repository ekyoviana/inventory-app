export default function DashboardCard({ title, value, warning }) {
  return (
    <div
      className={`p-5 rounded-2xl shadow-md bg-white hover:shadow-xl transition ${
        warning ? "border-l-4 border-red-500" : ""
      }`}
    >
      <h2 className="text-gray-500">{title}</h2>

      <p className="text-3xl font-bold mt-2 text-black">{value}</p>
    </div>
  );
}
