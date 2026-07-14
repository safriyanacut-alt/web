import React, { useState } from "react";
import {
  Sprout,
  Anchor,
  Briefcase,
  TrendingUp,
  Handshake,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Send,
  Award,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product } from "../types";

interface CollaborationHubProps {
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
  onAddCollaboration?: (collab: {
    name: string;
    org: string;
    contact: string;
    message: string;
    role: "producer" | "buyer" | "innovator";
    optionLabel: string;
  }) => void;
  hideForm?: boolean;
}

interface Option {
  id: string;
  label: string;
  impactLabel: string;
  impactValue: string;
  recommendedProducts: string[];
  tips: string;
}

interface RoleConfig {
  title: string;
  description: string;
  options: Option[];
}

const ROLES: Record<string, RoleConfig> = {
  producer: {
    title: "Nelayan & Petani Lokal",
    description: "Tingkatkan nilai tambah produk mentah Anda lewat inovasi hilirisasi agro-marine UTU Meulaboh.",
    options: [
      {
        id: "p1",
        label: "Mengolah limbah kelapa / cangkang kepiting & udang",
        impactLabel: "Potensi Pengurangan Limbah & Nilai Tambah",
        impactValue: "Hingga 85% efisiensi limbah, produk terjual 2.5x lebih mahal",
        recommendedProducts: ["ChitoGlucan (Krupuk Kitosan)", "AlgaGrow (Pupuk Alga)"],
        tips: "Daur ulang limbah organik laut menjadi pupuk cair atau kitosan pengawet alami."
      },
      {
        id: "p2",
        label: "Penyulingan komoditas mentah (Pala, Serai Wangi, Nilam)",
        impactLabel: "Proyeksi Kenaikan Pendapatan Bersih",
        impactValue: "+120% per musim panen dengan proses Cold-Press",
        recommendedProducts: ["Minyak Pala Meulaboh Premium"],
        tips: "Penyulingan langsung di pesisir memangkas rantai tengkulak dan menghasilkan minyak atsiri kualitas ekspor."
      },
      {
        id: "p3",
        label: "Pemasaran hasil tangkap ikan segar ke pasar digital",
        impactLabel: "Jangkauan Pasar & Pengiriman Efektif",
        impactValue: "Akses langsung ke 12+ distributor regional tanpa perantara",
        recommendedProducts: ["EcoFeed - Pakan Ikan Sidat"],
        tips: "Gunakan standardisasi pakan EcoFeed untuk menghasilkan ikan kualitas grade A konstan."
      }
    ]
  },
  buyer: {
    title: "Mitra Industri & Pembeli",
    description: "Dapatkan pasokan bahan baku agro-marine premium hasil hilirisasi laboratorium mahasiswa UTU.",
    options: [
      {
        id: "b1",
        label: "Membeli minyak pala murni untuk farmasi & aroma",
        impactLabel: "Kadar Safrol & Kemurnian Terjamin",
        impactValue: "99.8% pure natural, kadar air < 0.2%",
        recommendedProducts: ["Minyak Pala Meulaboh Premium"],
        tips: "Kami menyediakan suplai terjadwal langsung dari koperasi tani binaan Lab Agroteknologi UTU."
      },
      {
        id: "b2",
        label: "Mencari bahan baku herbal/pangan fungsional sehat",
        impactLabel: "Kadar Antioksidan & Polifenol Alami",
        impactValue: "Tinggi polifenol aktif, bebas pengawet buatan sintetik",
        recommendedProducts: ["RhizoTea (Teh Celup Mangrove)"],
        tips: "Teh herbal mangrove dipanen ramah lingkungan dengan menjaga kelestarian hutan pesisir Meulaboh."
      },
      {
        id: "b3",
        label: "Adopsi teknologi pupuk & pakan organik massal",
        impactLabel: "Efisiensi Biaya Operasional Tambak/Tani",
        impactValue: "Hemat biaya pakan 30% dan produktivitas naik 1.4x lipat",
        recommendedProducts: ["AlgaGrow (Pupuk Organik)", "EcoFeed (Pakan Sidat)"],
        tips: "Teknologi pakan alternatif berbasis tepung maggot & limbah ikan pesisir berkualitas unggul."
      }
    ]
  },
  innovator: {
    title: "Mahasiswa / Inventor Baru",
    description: "Gabung ke inkubator SeaGrow UTU untuk mengomersialkan hasil riset tugas akhir Anda.",
    options: [
      {
        id: "i1",
        label: "Patenkan formula bioteknologi agro-marine",
        impactLabel: "Dukungan Registrasi Paten UTU",
        impactValue: "100% bimbingan legalitas & subsidi pengajuan paten sederhana",
        recommendedProducts: ["ChitoGlucan", "AlgaGrow"],
        tips: "Sentra KI Universitas Teuku Umar memprioritaskan paten inovasi produk yang siap hilirisasi."
      },
      {
        id: "i2",
        label: "Akses dana hibah startup & kompetisi nasional",
        impactLabel: "Tingkat Kelulusan Hibah Nasional",
        impactValue: "Rata-rata pendanaan Rp 10M - Rp 25M per tim PKM unggulan",
        recommendedProducts: ["EcoFeed", "RhizoTea"],
        tips: "Ikuti pelatihan intensif penulisan proposal bisnis Agro-Marine bersama mentor berpengalaman."
      }
    ]
  }
};

export default function CollaborationHub({
  products = [],
  onSelectProduct,
  onAddCollaboration,
  hideForm = false
}: CollaborationHubProps) {
  const [activeRole, setActiveRole] = useState<"producer" | "buyer" | "innovator">("producer");
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number>(0);
  
  // Collaboration Form States
  const [formData, setFormData] = useState({
    name: "",
    org: "",
    contact: "",
    message: ""
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeConfig = ROLES[activeRole];
  const activeOption = activeConfig.options[selectedOptionIdx] || activeConfig.options[0];

  const handleRoleChange = (role: "producer" | "buyer" | "innovator") => {
    setActiveRole(role);
    setSelectedOptionIdx(0);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.contact) return;

    setIsSubmitting(true);
    setTimeout(() => {
      if (onAddCollaboration) {
        onAddCollaboration({
          name: formData.name,
          org: formData.org,
          contact: formData.contact,
          message: formData.message,
          role: activeRole,
          optionLabel: activeOption.label
        });
      }
      setIsSubmitting(false);
      setIsSubmitted(true);
      // Reset form
      setFormData({ name: "", org: "", contact: "", message: "" });
    }, 1000);
  };

  return (
    <section className="py-16 bg-gradient-to-b from-slate-50 to-white border-t border-b border-slate-150 relative overflow-hidden">
      {/* Background Decorative Rings */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-100/30 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-widest border border-emerald-100 mb-3">
            <Handshake size={12} className="animate-pulse" />
            <span>SeaGrow Synergy Network</span>
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Pusat Kemitraan & Kalkulator Dampak Agro-Marine
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-2">
            Pilih profil Anda untuk menghitung potensi keuntungan, mencocokkan produk inovasi UTU yang relevan, atau ajukan kerjasama langsung.
          </p>
        </div>

        {/* Profiles/Roles Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {(Object.keys(ROLES) as Array<"producer" | "buyer" | "innovator">).map((roleKey) => {
            const role = ROLES[roleKey];
            const isActive = activeRole === roleKey;
            return (
              <button
                key={roleKey}
                onClick={() => handleRoleChange(roleKey)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm scale-[1.02]"
                    : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                }`}
              >
                {roleKey === "producer" && <Sprout size={14} />}
                {roleKey === "buyer" && <Briefcase size={14} />}
                {roleKey === "innovator" && <Anchor size={14} />}
                <span>{role.title}</span>
              </button>
            );
          })}
        </div>

        {/* Content Layout - Two Columns */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Simulator (Left) - 7 cols (or 12 if hideForm is true) */}
          <div className={`${hideForm ? "lg:col-span-12" : "lg:col-span-7"} bg-white rounded-3xl border border-slate-150 shadow-xs p-5 sm:p-6 space-y-6 text-left`}>
            <div>
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                {hideForm ? (
                  <>
                    <Sparkles size={12} className="text-emerald-500 animate-pulse" />
                    <span>PILIH KEBUTUHAN ANDA UNTUK PERTANYAAN REKOMENDASI PRODUK</span>
                  </>
                ) : (
                  <span>LANGKAH 1: PILIH FOKUS KEBUTUHAN ANDA</span>
                )}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">{activeConfig.description}</p>
              
              <div className="mt-3.5 space-y-2">
                {activeConfig.options.map((opt, idx) => {
                  const isOptSelected = idx === selectedOptionIdx;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedOptionIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                        isOptSelected
                          ? "bg-emerald-50/50 border-emerald-500 ring-2 ring-emerald-500/10"
                          : "bg-slate-50/50 border-slate-150 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border text-[11px] font-bold mt-0.5 ${
                        isOptSelected ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-300 text-slate-500"
                      }`}>
                        {idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className={`text-xs font-bold leading-tight block ${
                          isOptSelected ? "text-emerald-900" : "text-slate-800"
                        }`}>
                          {opt.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Simulated Impact Result */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={16} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                  ESTIMASI & HASIL SINERGI SEAGROW
                </span>
              </div>

              <div className="space-y-3.5 relative z-10">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">
                    {activeOption.impactLabel}
                  </span>
                  <p className="text-base sm:text-lg font-extrabold text-white leading-tight mt-0.5">
                    {activeOption.impactValue}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                  <span className="text-[9px] text-slate-400 font-bold uppercase block w-full mb-1">
                    Rekomendasi Produk Hilirisasi Terkait:
                  </span>
                  {activeOption.recommendedProducts.map((prod, i) => {
                    const matched = products.find((p) => {
                      const pName = p.name.toLowerCase();
                      const recName = prod.toLowerCase();
                      
                      if (pName.includes("pala") && recName.includes("pala")) return true;
                      if ((pName.includes("chito") || pName.includes("krupuk")) && (recName.includes("chito") || recName.includes("krupuk"))) return true;
                      if (pName.includes("alga") && recName.includes("alga")) return true;
                      if (pName.includes("rhizo") && recName.includes("rhizo")) return true;
                      if (pName.includes("feed") && recName.includes("feed")) return true;
                      
                      return pName.includes(recName) || recName.includes(pName);
                    });

                    if (matched) {
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onSelectProduct && onSelectProduct(matched)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 active:scale-95 text-emerald-300 text-[10px] font-black border border-emerald-500/30 transition-all cursor-pointer shadow-xs"
                          title={`Buka detail produk ${matched.name}`}
                        >
                          <Sparkles size={8} className="text-emerald-400 animate-pulse" />
                          <span>{prod}</span>
                          <span className="text-[8px] bg-emerald-600/60 text-emerald-100 px-1 py-0.2 rounded font-extrabold ml-1">Lihat Detail ➔</span>
                        </button>
                      );
                    }

                    return (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-extrabold border border-slate-700">
                        <Sparkles size={8} />
                        {prod}
                      </span>
                    );
                  })}
                </div>

                <div className="text-[10px] text-slate-300 bg-white/5 p-2.5 rounded-lg border border-white/5 leading-relaxed italic">
                  💡 <strong>Tip Praktis:</strong> {activeOption.tips}
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Partnership Form (Right) - 5 cols */}
          {!hideForm && (
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-150 shadow-xs p-5 sm:p-6 text-left space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 text-emerald-700">
                  <MessageSquare size={16} />
                  <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 uppercase">
                    Ajukan Proposal / Kerjasama
                  </h4>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Lab Inovasi Agro-Marine Universitas Teuku Umar
                </p>
              </div>

              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.form
                    key="form"
                    onSubmit={handleFormSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3.5"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Nama Lengkap *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Masukkan nama Anda"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Instansi / Koperasi / Usaha
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Koperasi Tani Jaya Meulaboh"
                        value={formData.org}
                        onChange={(e) => setFormData({ ...formData, org: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        No. WhatsApp / Email *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Contoh: 0812-XXXX-XXXX"
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Pesan atau Kebutuhan Kerjasama
                      </label>
                      <textarea
                        rows={3}
                        placeholder={`Saya tertarik dengan solusi "${activeOption.label}" untuk diterapkan pada usaha saya...`}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-98"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-1">
                          <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Mengirim...
                        </span>
                      ) : (
                        <>
                          <Send size={13} />
                          <span>Kirim Permintaan Kolaborasi</span>
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-center space-y-3.5 py-8"
                  >
                    <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-slate-900 text-sm">
                        Permintaan Kolaborasi Terkirim!
                      </h5>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                        Terima kasih atas antusiasme Anda. Tim Humas & Inkubator SeaGrow UTU akan segera menghubungi Anda melalui kontak yang Anda berikan dalam waktu 1x24 jam.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsSubmitted(false)}
                      className="mt-2 text-[10px] font-black text-emerald-700 hover:underline cursor-pointer"
                    >
                      ← Kirim Proposal Baru
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
