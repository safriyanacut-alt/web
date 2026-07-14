import React, { useState, useRef, useEffect } from "react";
import { PlusCircle, Info, Sparkles, Image, Heart, Award, ShieldAlert, ArrowRight, CheckCircle2, Upload, Handshake } from "lucide-react";
import { Product, BadgeType, ProductStatus } from "../types";
import { compressAndResizeImage } from "../utils/image";
import CollaborationHub from "./CollaborationHub";

interface SubmitProductProps {
  onAddProduct: (newProd: Product) => void;
  onNavigateToTab: (tab: string) => void;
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
  initialSubTab?: "form" | "kemitraan";
  onSubTabChange?: (subTab: "form" | "kemitraan") => void;
}

const PRESET_IMAGES = [
  {
    name: "Minyak Pala / Herbal",
    url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Keripik / Makanan Ringan",
    url: "https://images.unsplash.com/photo-1599490659213-e2b9527bb087?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Pertanian Organik / Cairan",
    url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Teh Herbal / Seduhan",
    url: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Pakan Ikan / Pelet / Benih",
    url: "https://images.unsplash.com/photo-1518049360754-dbf38927a421?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Kerajinan Anyaman / Tas",
    url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Madu Hutan / Alami",
    url: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600"
  }
];

export default function SubmitProduct({
  onAddProduct,
  onNavigateToTab,
  products = [],
  onSelectProduct,
  onAddCollaboration,
  initialSubTab = "form",
  onSubTabChange
}: SubmitProductProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [success, setSuccess] = useState(false);
  const [subTab, setSubTab] = useState<"form" | "kemitraan">(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const handleSubTabChange = (newTab: "form" | "kemitraan") => {
    setSubTab(newTab);
    if (onSubTabChange) {
      onSubTabChange(newTab);
    }
  };

  // Form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Agro-Marine");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<ProductStatus>("Ready Stock");
  const [makerName, setMakerName] = useState("");
  const [makerMajor, setMakerMajor] = useState("");
  const [description, setDescription] = useState("");
  const [impact, setImpact] = useState("");
  const [origin, setOrigin] = useState("");
  const [fundingSource, setFundingSource] = useState("");
  const [awardsInput, setAwardsInput] = useState("");
  const [badge, setBadge] = useState<BadgeType>("none");
  const [isCustomBadge, setIsCustomBadge] = useState(false);
  const [customBadgeText, setCustomBadgeText] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeImage = async () => {
    if (!imageUrl) {
      alert("Silakan pilih atau unggah gambar terlebih dahulu sebelum menganalisis dengan AI!");
      return;
    }
    try {
      setIsAnalyzing(true);
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl, mode: "product" }),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menganalisis gambar.");
      }
      const data = await response.json();
      
      if (data.name) setName(data.name);
      if (data.category) setCategory(data.category);
      if (data.price) setPrice(data.price.toString());
      if (data.description) setDescription(data.description);
      if (data.makerName) setMakerName(data.makerName);
      if (data.makerMajor) setMakerMajor(data.makerMajor);
      if (data.impact) setImpact(data.impact);
      if (data.origin) setOrigin(data.origin);
      if (data.fundingSource) setFundingSource(data.fundingSource);
      if (data.awards) {
        setAwardsInput(Array.isArray(data.awards) ? data.awards.join(", ") : data.awards);
      }
      if (data.badge) {
        const standardBadges = ["Juara Nasional", "Gold Medal", "Silver Medal", "Finalis", "Peserta Kompetisi", "none"];
        if (standardBadges.includes(data.badge)) {
          setBadge(data.badge as BadgeType);
          setIsCustomBadge(false);
        } else {
          setIsCustomBadge(true);
          setCustomBadgeText(data.badge);
        }
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menganalisis gambar dengan AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsUploading(true);
        const compressed = await compressAndResizeImage(file, 800, 600, 0.7);
        setImageUrl(compressed);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses file gambar produk.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const parsedPrice = parseFloat(price.replace(/[^0-9]/g, "")) || 0;
    if (!name || !makerName || parsedPrice <= 0 || !imageUrl) {
      alert("Silakan lengkapi kolom nama produk, harga, pembuat, dan pilih/masukkan gambar!");
      return;
    }

    // Process comma separated awards
    const awardsList = awardsInput
      ? awardsInput
          .split(",")
          .map((a) => a.trim())
          .filter((a) => a.length > 0)
      : [];

    const newProduct: Product = {
      id: "prod-" + Math.floor(Math.random() * 100000),
      name,
      category,
      price: parsedPrice,
      status: "Pending",
      makerName,
      makerMajor,
      description,
      impact,
      origin: origin || "Program Mandiri Mahasiswa UTU",
      fundingSource: fundingSource || "Swadaya Mandiri Kelompok",
      awards: awardsList,
      badge: isCustomBadge ? customBadgeText || "none" : badge,
      imageUrl,
      sales: 0,
      views: 12,
      createdAt: new Date().toISOString()
    };

    onAddProduct(newProduct);
    setSuccess(true);
  };

  const handleReset = () => {
    setName("");
    setCategory("Agro-Marine");
    setPrice("");
    setStatus("Ready Stock");
    setMakerName("");
    setMakerMajor("");
    setDescription("");
    setImpact("");
    setOrigin("");
    setFundingSource("");
    setAwardsInput("");
    setBadge("none");
    setIsCustomBadge(false);
    setCustomBadgeText("");
    setImageUrl("");
    setSuccess(false);
  };

  if (success) {
    return (
      <div className="py-20 bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="max-w-xl w-full mx-4 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-2xl">
            🎉
          </div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Pendaftaran Berhasil Dikirim!</h3>
          <p className="text-slate-500 text-xs sm:text-sm px-6 leading-relaxed">
            Inovasi produk Anda telah berhasil didaftarkan ke SeaGrow. Produk Anda masuk ke tahap antrean persetujuan (Pending Approvals) oleh pihak pengelola/admin sebelum dipublikasikan.
          </p>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-xs font-semibold text-amber-800 flex items-center gap-2 justify-center">
            <CheckCircle2 size={16} className="text-amber-500 flex-shrink-0" />
            <span>Menunggu persetujuan dari Admin SeaGrow UTU untuk tampil di Marketplace.</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
            <button
              onClick={() => onNavigateToTab("marketplace")}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-200/50 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Lihat di Marketplace</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
            >
              Daftarkan Karya Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (subTab === "kemitraan") {
    return (
      <div className="py-12 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Page Header */}
          <div className="text-center mb-6">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Sinergi, Kemitraan & Kalkulator Dampak
            </h2>
            <p className="text-slate-500 mt-2 text-xs sm:text-sm max-w-2xl mx-auto font-medium">
              Pusat interaksi nelayan, petani, pembeli, industri, dan inventor agro-marine serta kalkulasi proyeksi hasil hilirisasi.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex justify-center gap-2 mb-8 bg-slate-200/50 p-1 rounded-2xl max-w-md mx-auto border border-slate-200">
            <button
              onClick={() => handleSubTabChange("form")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer w-1/2 justify-center ${
                subTab === "form"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <PlusCircle size={13} />
              <span>Daftar Produk</span>
            </button>
            <button
              onClick={() => handleSubTabChange("kemitraan")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer w-1/2 justify-center ${
                subTab === "kemitraan"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Handshake size={13} />
              <span>Mitra & Kalkulator</span>
            </button>
          </div>

          {/* Embedded Collaboration Hub with high-fidelity container styling */}
          <div className="bg-white rounded-3xl border border-slate-150 shadow-xs overflow-hidden">
            <CollaborationHub
              products={products}
              onSelectProduct={onSelectProduct}
              onAddCollaboration={onAddCollaboration}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Page Header */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Form Pendaftaran Produk Mahasiswa
          </h2>
          <p className="text-slate-500 mt-2 text-xs sm:text-sm max-w-2xl mx-auto font-medium">
            Tunjukkan inovasi Agro-Marine, Olahan Pangan, Teknologi, maupun Kriya kreatif kelompok Anda. Isi form berikut untuk dikurasi masuk ke platform SeaGrow UTU Meulaboh.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex justify-center gap-2 mb-8 bg-slate-200/50 p-1 rounded-2xl max-w-md mx-auto border border-slate-200">
          <button
            onClick={() => handleSubTabChange("form")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer w-1/2 justify-center ${
              subTab === "form"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PlusCircle size={13} />
            <span>Daftar Produk</span>
          </button>
          <button
            onClick={() => handleSubTabChange("kemitraan")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer w-1/2 justify-center ${
              subTab === "kemitraan"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Handshake size={13} />
            <span>Mitra & Kalkulator</span>
          </button>
        </div>

        {/* Submit Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          
          <div className="bg-gradient-to-r from-emerald-600 to-cyan-600 py-6 px-6 sm:px-8 text-white flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <PlusCircle size={22} />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">Daftarkan Produk Inovasi Kewirausahaan</h3>
              <p className="text-xs text-emerald-100 font-medium">Data akan langsung tersimpan di dalam katalog lokal browser.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            
            {/* SECTION 1: INFORMASI UMUM */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                1. Informasi Dasar Produk
              </h4>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Nama Produk */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Nama Karya / Inovasi Produk *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: ChitoGlucan Krupuk Sehat"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>

                {/* Kategori */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Kategori Utama *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-bold"
                  >
                    <option value="Agro-Marine">Agro-Marine</option>
                    <option value="Olahan Makanan">Olahan Makanan</option>
                    <option value="Teknologi">Teknologi</option>
                    <option value="Kerajinan">Kerajinan</option>
                    <option value="Jasa">Jasa</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Harga */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Harga Jual (Rupiah) *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Contoh: 15000"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>

                {/* Status */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Status Stok Katalog *</label>
                  <div className="grid grid-cols-2 gap-2 mt-0.5">
                    <button
                      type="button"
                      onClick={() => setStatus("Ready Stock")}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        status === "Ready Stock"
                          ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Ready Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("Pre-Order")}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        status === "Pre-Order"
                          ? "bg-sky-50 border-sky-500 text-sky-700"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Pre-Order
                    </button>
                  </div>
                </div>
              </div>

              {/* Deskripsi */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-700">Deskripsi Lengkap Produk *</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan apa itu produk Anda, bahan pembentuk, manfaat kegunaan, dan keunikan yang dimiliki agar menarik pembeli."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold resize-none"
                />
              </div>
            </div>

            {/* SECTION 2: PROFIL KREATOR & IMPACT */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                2. Profil Kreator & Dampak Sosial-Ekologi
              </h4>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Pembuat */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Nama Inovator / Ketua Kelompok *</label>
                  <input
                    type="text"
                    required
                    value={makerName}
                    onChange={(e) => setMakerName(e.target.value)}
                    placeholder="Contoh: Yusuf Al-Farabi & Kelompok"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>

                {/* Prodi */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Program Studi & Angkatan (UTU) *</label>
                  <input
                    type="text"
                    required
                    value={makerMajor}
                    onChange={(e) => setMakerMajor(e.target.value)}
                    placeholder="Contoh: Agroteknologi, UTU 2023"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Dampak (Social and Eco Impact) */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-rose-700 flex items-center gap-1">
                  <Heart size={12} className="fill-rose-500 text-rose-500" />
                  Dampak Produk bagi Lingkungan & Masyarakat Sekitar Meulaboh *
                </label>
                <textarea
                  required
                  rows={3}
                  value={impact}
                  onChange={(e) => setImpact(e.target.value)}
                  placeholder="Contoh: Meningkatkan ekonomi petani kelapa sawit rakyat melalui daur ulang limbah tandan kosong menjadi media tanam bernilai ekonomi."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold resize-none"
                />
              </div>
            </div>

            {/* SECTION 3: ASAL-USUL & PRESTASI (Core Requirement) */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                3. Riwayat Pengembangan & Penghargaan Produk
              </h4>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Asal Usul */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Asal Kegiatan Pengembangan Produk</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Contoh: Lomba PKM Kewirausahaan 2025"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>

                {/* Sumber Dana */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Sumber Pendanaan / Program</label>
                  <input
                    type="text"
                    value={fundingSource}
                    onChange={(e) => setFundingSource(e.target.value)}
                    placeholder="Contoh: Dana Hibah Belmawa Kemendikbud"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Riwayat Lomba / Awards */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Riwayat Prestasi & Penghargaan (Pisahkan Koma)</label>
                  <input
                    type="text"
                    value={awardsInput}
                    onChange={(e) => setAwardsInput(e.target.value)}
                    placeholder="Contoh: Juara 1 Expo Kreativitas, Favorit Juri KMI"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  />
                </div>

                {/* Badge Type */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-700">Gelar / Badge Prestasi Terpilih</label>
                  <select
                    value={isCustomBadge ? "custom" : badge}
                    onChange={(e) => {
                      if (e.target.value === "custom") {
                        setIsCustomBadge(true);
                      } else {
                        setIsCustomBadge(false);
                        setBadge(e.target.value as BadgeType);
                      }
                    }}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-bold"
                  >
                    <option value="none">Tidak Ada Badge khusus</option>
                    <option value="Juara Nasional">Juara Nasional 🏆</option>
                    <option value="Gold Medal">Gold Medal 🥇</option>
                    <option value="Silver Medal">Silver Medal 🥈</option>
                    <option value="Finalis">Finalis 🏅</option>
                    <option value="Peserta Kompetisi">Peserta Kompetisi 🎖️</option>
                    <option value="custom">✍️ Tulis Kustom / Prestasi Lain...</option>
                  </select>

                  {isCustomBadge && (
                    <div className="mt-2 flex flex-col gap-1">
                      <label className="text-[10px] font-black text-amber-700 uppercase tracking-wider">✍️ Tulis Nama Prestasi Kustom:</label>
                      <input
                        type="text"
                        value={customBadgeText}
                        onChange={(e) => setCustomBadgeText(e.target.value)}
                        placeholder="Contoh: Juara 1 Inovasi Aceh 2025"
                        className="w-full px-4 py-2 bg-amber-50/50 border border-amber-200 focus:border-amber-500 text-slate-800 rounded-xl outline-none text-xs font-bold transition-all shadow-2xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 4: MEDIA GAMBAR */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Image size={14} className="text-slate-400" />
                4. Foto / Visualisasi Produk *
              </h4>

              {/* Direct image input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-700">Gambar Kustom (Pilih File atau Input Tautan)</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={imageUrl}
                    disabled={isUploading}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Masukkan link gambar eksternal atau pilih file lokal..."
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold disabled:opacity-50"
                  />
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    disabled={isUploading}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className={`flex items-center gap-1.5 px-4 py-2.5 text-white text-xs font-bold rounded-xl cursor-pointer transition-all flex-shrink-0 ${
                      isUploading 
                        ? "bg-slate-400 cursor-not-allowed" 
                        : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    <Upload size={14} className={isUploading ? "animate-bounce" : ""} />
                    <span>{isUploading ? "Proses..." : "Unggah Foto"}</span>
                  </button>
                </div>

                {imageUrl && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={handleAnalyzeImage}
                      disabled={isAnalyzing}
                      className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer border ${
                        isAnalyzing
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200 cursor-wait animate-pulse"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 shadow-sm shadow-emerald-200"
                      }`}
                    >
                      <Sparkles size={14} className={isAnalyzing ? "animate-spin" : "text-amber-300 fill-amber-300"} />
                      <span>{isAnalyzing ? "Membaca & Menganalisis Gambar dengan AI..." : "✨ AI Baca Gambar & Isi Form Otomatis"}</span>
                    </button>
                    <p className="text-[10px] text-emerald-600 font-semibold mt-1.5 text-center">
                      AI akan membaca informasi, nama produk, kategori, harga, inovator, deskripsi, hingga dampak produk langsung dari foto Anda.
                    </p>
                  </div>
                )}
              </div>

              {/* Presets images */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wide">
                  Atau klik salah satu Preset Foto Sesuai Jenis Produk Anda:
                </span>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_IMAGES.map((preset, idx) => {
                    const isSelected = imageUrl === preset.url;
                    return (
                      <div
                        key={idx}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`cursor-pointer rounded-xl border p-2 flex flex-col gap-1.5 items-center justify-between text-center transition-all ${
                          isSelected
                            ? "border-2 border-emerald-600 bg-emerald-50/50"
                            : "border-slate-150 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <span className="text-[9px] font-black leading-tight text-slate-700">{preset.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Kosongkan Form
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-200/50 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Daftarkan Karya Sekarang</span>
                <Sparkles size={14} className="text-amber-300 fill-amber-300" />
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
}
