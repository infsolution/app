export default function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  let cls = "bg-blue-50 text-blue-700";
  if (s === "APPROVED" || s === "CONECTADO" || s === "CONNECTED") cls = "bg-green-50 text-green-700";
  else if (s === "PENDING") cls = "bg-amber-50 text-amber-700";
  else if (s === "REJECTED" || s.includes("ERROR")) cls = "bg-red-50 text-red-700";
  return <span className={`px-2 py-1 rounded-lg text-xs font-medium ${cls}`}>{status}</span>;
}
