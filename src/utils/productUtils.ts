import { BadgeType } from "../types";

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

export function getBadgeDetails(badge: BadgeType) {
  if (!badge || badge === "none") return null;
  switch (badge) {
    case "Juara Nasional":
      return {
        label: "🏆 Juara Nasional",
        class: "bg-amber-500 text-white border-amber-600",
        iconColor: "text-amber-200"
      };
    case "Gold Medal":
      return {
        label: "🥇 Gold Medal",
        class: "bg-amber-100 text-amber-800 border-amber-300",
        iconColor: "text-amber-600"
      };
    case "Silver Medal":
      return {
        label: "🥈 Silver Medal",
        class: "bg-slate-100 text-slate-800 border-slate-300",
        iconColor: "text-slate-500"
      };
    case "Finalis":
      return {
        label: "🏅 Finalis",
        class: "bg-teal-500 text-white border-teal-600",
        iconColor: "text-teal-200"
      };
    case "Peserta Kompetisi":
      return {
        label: "🎖️ Peserta",
        class: "bg-sky-50 text-sky-800 border-sky-300",
        iconColor: "text-sky-500"
      };
    default:
      return {
        label: `🏆 ${badge}`,
        class: "bg-amber-600 text-white border-amber-700 shadow-sm",
        iconColor: "text-amber-200"
      };
  }
}
