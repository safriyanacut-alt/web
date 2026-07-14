import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, BookOpen, Award, CheckCircle2, Droplet, Eye, EyeOff, Upload, Image as ImageIcon, RotateCcw, Settings2, Plus, Trash2, ChevronLeft, ChevronRight, Play, Pause, Cpu, Anchor, Sprout, HeartHandshake, ChevronDown, Sparkles } from "lucide-react";
import { HomepageSettings, Product, Article } from "../types";
import EditableText from "./EditableText";
import { compressAndResizeImage } from "../utils/image";

interface HeroProps {
  settings: HomepageSettings;
  onUpdateSettings: (newSettings: HomepageSettings) => void;
  isEditable: boolean;
  onExplore: () => void;
  onSubmitProduct: () => void;
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  articles?: Article[];
  onUpdateArticle?: (art: Article) => void;
}

export default function Hero({
  settings,
  onUpdateSettings,
  isEditable,
  onExplore,
  onSubmitProduct,
  products = [],
  onSelectProduct,
  onUpdateProduct,
  articles = [],
  onUpdateArticle
}: HeroProps) {
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const slideInputRef = useRef<HTMLInputElement>(null);
  const [isBgUploading, setIsBgUploading] = useState(false);
  const [isBannerUploading, setIsBannerUploading] = useState(false);

  // Carousel/Slide States & Fallbacks
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState<boolean>(false);
  const [uploadingSlideIndex, setUploadingSlideIndex] = useState<number | null>(null);
  const [isAnalyzingSlide, setIsAnalyzingSlide] = useState(false);

  const handleAnalyzeSlideImage = async (currentInnovator: any, matchedProduct: any, matchedArticle: any) => {
    const currentImageUrl = bannerImages[safeActiveIndex];
    if (!currentImageUrl) {
      alert("Tidak ada gambar slide yang aktif untuk dianalisis.");
      return;
    }
    try {
      setIsAnalyzingSlide(true);
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: currentImageUrl, mode: "slide" }),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menganalisis gambar slide.");
      }
      const data = await response.json();

      // Update the settings slideInnovators lists
      const updated = [...slideInnovators];
      if (updated[safeActiveIndex]) {
        updated[safeActiveIndex] = {
          ...updated[safeActiveIndex],
          productName: data.productName || updated[safeActiveIndex].productName,
          name: data.name || updated[safeActiveIndex].name,
          major: data.major || updated[safeActiveIndex].major,
          impact: data.impact || updated[safeActiveIndex].impact,
          badge: data.badge || updated[safeActiveIndex].badge,
        };
        onUpdateSettings({
          ...settings,
          slideInnovators: updated
        });
      }

      // Also propagate to matchedProduct if exists to keep them beautifully synchronized!
      if (matchedProduct && onUpdateProduct) {
        onUpdateProduct({
          ...matchedProduct,
          name: data.productName || matchedProduct.name,
          makerName: data.name || matchedProduct.makerName,
          makerMajor: data.major || matchedProduct.makerMajor,
          description: data.impact || matchedProduct.description,
        });
      } else if (matchedArticle && onUpdateArticle) {
        onUpdateArticle({
          ...matchedArticle,
          title: data.productName || matchedArticle.title,
          excerpt: data.impact || matchedArticle.excerpt,
        });
      }
      alert("✨ Sukses membaca gambar slide! Informasi inovator & deskripsi produk telah diperbarui.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menganalisis gambar dengan AI.");
    } finally {
      setIsAnalyzingSlide(false);
    }
  };

  const bannerImages = settings.heroBannerImages && settings.heroBannerImages.length > 0
    ? settings.heroBannerImages
    : [settings.heroImageUrl || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800"];

  const safeActiveIndex = Math.min(activeSlideIndex, bannerImages.length - 1);

  // Auto-sliding effect
  React.useEffect(() => {
    if (isAutoplayPaused || isEditable) return;
    if (bannerImages.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % bannerImages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [bannerImages, isAutoplayPaused, isEditable]);

  // Local state to track which philosophy card is expanded
  const [activePhilosophy, setActivePhilosophy] = useState<"sea" | "grow_plant" | "grow_develop" | null>(null);

  // Local state to track if the logo philosophy collapse is open
  const [isPhilosophyOpen, setIsPhilosophyOpen] = useState<boolean>(false);

  // Pre-defined student innovators mapped per-slide to the image banner
  const slideInnovators = settings.slideInnovators && settings.slideInnovators.length > 0
    ? settings.slideInnovators
    : [
        {
          name: "Yusuf Al-Farabi & Tim",
          major: "Agroteknologi (FP UTU)",
          productName: "Minyak Pala Meulaboh Premium",
          role: "Inovator Utama",
          impact: "Minyak Pala premium yang diekstrak dengan metode cold-press dari biji pala pilihan hasil perkebunan rakyat di Meulaboh, Aceh Barat. Memiliki aroma khas menenangkan, berkhasiat meringankan sakit kepala, insomnia, serta nyeri otot. Diproduksi higienis tanpa campuran bahan kimia sintetis.",
          badge: "Juara 1 Inovasi Aceh 2025",
          iconName: "sprout"
        },
        {
          name: "Siti Aminah & Kelompok",
          major: "Teknologi Hasil Perikanan (FPIK UTU)",
          productName: "ChitoGlucan - Krupuk Rumput Laut Kitosan",
          role: "Biotech & Food Processing Lead",
          impact: "Krupuk sehat berkalsium tinggi yang diformulasikan dari rumput laut segar pesisir Barat Aceh dikombinasikan dengan kitosan dari kulit udang. Renyah, gurih alami tanpa MSG, serta kaya akan serat dan mineral penting untuk metabolisme tubuh.",
          badge: "PIMNAS 38 Gold Medal",
          iconName: "anchor"
        },
        {
          name: "Rian Hidayat & Tim Riset",
          major: "Akuakultur (FPIK UTU)",
          productName: "AlgaGrow - Pupuk Organik Ekstrak Alga",
          role: "Agro-Marine Bio-Technology Lead",
          impact: "Formula pupuk organik cair yang memanfaatkan ekstrak alga cokelat (Sargassum sp.) yang melimpah di perairan pantai Meulaboh. Mengandung hormon pertumbuhan alami (auksin, giberelin, sitokinin) yang mempercepat pembungaan, pembuahan, serta meningkatkan imunitas tanaman hortikultura.",
          badge: "Top 10 Startup Inovatif UTU",
          iconName: "cpu"
        },
        {
          name: "Laila Wardani & Tim",
          major: "Ilmu Kelautan (FPIK UTU)",
          productName: "RhizoTea - Teh Celup Daun Mangrove",
          role: "Eco-Entrepreneurship Lead",
          impact: "Teh herbal fungsional yang dibuat dari pucuk daun mangrove Rhizophora mucronata pilihan yang dikeringkan sempurna. Kaya akan kandungan antioksidan, flavonoid, dan tanin untuk membantu mendetoksifikasi tubuh, menurunkan gula darah, serta merilekskan pikiran.",
          badge: "WYIE 2025 Silver Medal",
          iconName: "handshake"
        },
        {
          name: "Muhammad Farhan",
          major: "Perikanan & Peternakan (FPIK UTU)",
          productName: "EcoFeed - Pakan Ikan Sidat",
          role: "Marine Biotech Specialist",
          impact: "Pakan pelet apung bernutrisi tinggi khusus untuk budidaya sidat dan ikan karnivora air tawar. Menggunakan formulasi tepung ikan rucah pesisir Meulaboh, tepung maggot BSF hasil limbah organik pertanian, serta diperkaya multivitamin untuk mempercepat laju pertumbuhan harian ikan.",
          badge: "Paten Sederhana Terdaftar",
          iconName: "sparkles"
        }
      ];

  const handleUpdateInnovator = (index: number, key: string, val: string) => {
    const updated = [...slideInnovators];
    if (!updated[index]) return;
    updated[index] = { ...updated[index], [key]: val };
    onUpdateSettings({
      ...settings,
      slideInnovators: updated
    });
  };

  const getInnovatorIcon = (iconName?: string) => {
    switch (iconName) {
      case "sprout":
        return <Sprout size={12} className="text-emerald-400" />;
      case "anchor":
        return <Anchor size={12} className="text-blue-400" />;
      case "cpu":
        return <Cpu size={12} className="text-cyan-400" />;
      case "handshake":
        return <HeartHandshake size={12} className="text-amber-400" />;
      case "sparkles":
        return <Sparkles size={12} className="text-pink-400" />;
      default:
        return <Sprout size={12} className="text-emerald-400" />;
    }
  };

  const updateField = (key: keyof HomepageSettings, value: string | boolean) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  const handleUpdateSlideUrl = (index: number, url: string) => {
    const updatedImages = [...bannerImages];
    updatedImages[index] = url;
    onUpdateSettings({
      ...settings,
      heroBannerImages: updatedImages,
      heroImageUrl: index === 0 ? url : settings.heroImageUrl
    });
  };

  const handleSlideFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadingSlideIndex !== null) {
      const targetIndex = uploadingSlideIndex;
      try {
        const compressed = await compressAndResizeImage(file, 1000, 600, 0.7);
        const updatedImages = [...bannerImages];
        updatedImages[targetIndex] = compressed;
        onUpdateSettings({
          ...settings,
          heroBannerImages: updatedImages,
          heroImageUrl: targetIndex === 0 ? compressed : settings.heroImageUrl
        });
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses gambar slide.");
      } finally {
        setUploadingSlideIndex(null);
      }
    }
  };

  const handleAddSlide = () => {
    if (bannerImages.length >= 5) {
      alert("Maksimal 5 gambar banner.");
      return;
    }
    const placeholders = [
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1530982009880-aacb15bda804?auto=format&fit=crop&q=80&w=800"
    ];
    const newUrl = placeholders[bannerImages.length] || placeholders[0];
    const updatedImages = [...bannerImages, newUrl];
    onUpdateSettings({
      ...settings,
      heroBannerImages: updatedImages
    });
    setActiveSlideIndex(updatedImages.length - 1);
  };

  const handleDeleteSlide = (indexToDelete: number) => {
    if (bannerImages.length <= 1) {
      alert("Minimal harus memiliki 1 gambar banner.");
      return;
    }
    const updatedImages = bannerImages.filter((_, idx) => idx !== indexToDelete);
    onUpdateSettings({
      ...settings,
      heroBannerImages: updatedImages,
      heroImageUrl: indexToDelete === 0 ? updatedImages[0] : settings.heroImageUrl
    });
    setActiveSlideIndex((prev) => Math.max(0, Math.min(prev, updatedImages.length - 1)));
  };

  const handleBgFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsBgUploading(true);
        const compressed = await compressAndResizeImage(file, 1200, 800, 0.6);
        onUpdateSettings({
          ...settings,
          heroBgImageUrl: compressed,
          showHeroBgImage: true
        });
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses file background.");
      } finally {
        setIsBgUploading(false);
      }
    }
  };

  const handleBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsBannerUploading(true);
        const compressed = await compressAndResizeImage(file, 1000, 600, 0.7);
        updateField("heroImageUrl", compressed);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses file banner.");
      } finally {
        setIsBannerUploading(false);
      }
    }
  };

  const philosophyItems = [
    {
      id: "sea" as const,
      title: "🌊 SEA (LAUT)",
      color: "from-sky-500 to-sky-600 shadow-sky-100",
      textColor: "text-sky-700",
      bgColor: "bg-sky-50/50 border-sky-100",
      iconColor: "text-sky-500",
      descKey: "philosophySea" as const,
      short: "Potensi laut tak terbatas & semangat ketahanan pesisir Barat Aceh."
    },
    {
      id: "grow_plant" as const,
      title: "🌱 GROW (TANAMAN)",
      color: "from-emerald-500 to-emerald-600 shadow-emerald-100",
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50/50 border-emerald-100",
      iconColor: "text-emerald-500",
      descKey: "philosophyGrowPlant" as const,
      short: "Kehidupan berkelanjutan, harapan, & pertumbuhan berakar ilmu."
    },
    {
      id: "grow_develop" as const,
      title: "👥 GROW (BERTUMBUH)",
      color: "from-teal-500 to-teal-600 shadow-teal-100",
      textColor: "text-teal-700",
      bgColor: "bg-teal-50/50 border-teal-100",
      iconColor: "text-teal-500",
      descKey: "philosophyGrowDevelop" as const,
      short: "Kolaborasi melayani dengan hati bagi segenap mahasiswa UTU."
    }
  ];

  return (
    <section className="relative overflow-hidden py-10 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-white">
      {/* Background Image abstract nature if configured */}
      {settings.showHeroBgImage && settings.heroBgImageUrl && (
        <div className="absolute inset-0 pointer-events-none select-none z-[1] overflow-hidden animate-fade-in">
          <img
            src={settings.heroBgImageUrl}
            alt="Hero Background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 scale-105 transition-all duration-1000"
          />
          {/* Nature blend overlay gradients to ensure excellent legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50/80 via-transparent to-white z-[2]" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-50/90 via-transparent to-transparent z-[2]" />
        </div>
      )}

      {/* Decorative background grid and blurs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c712_1px,transparent_1px),linear-gradient(to_bottom,#10b98112_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] z-[3]" />
      
      <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-300/30 rounded-full blur-3xl z-[3]" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-sky-300/20 rounded-full blur-3xl z-[3]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Main Text Copy & Actions */}
          <div className="lg:col-span-7 flex flex-col space-y-6 text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider animate-fade-in"
            >
              <Award size={14} className="text-emerald-600 animate-pulse" />
              <span>SeaGrow Agro-Marine Hub UTU Meulaboh</span>
            </motion.div>

            {/* Editable Big Heading */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
              <EditableText
                value={settings.heroTitle}
                onSave={(val) => updateField("heroTitle", val)}
                type="input"
                isEditable={isEditable}
                label="Judul Hero Utama"
                className="bg-gradient-to-r from-emerald-700 via-teal-700 to-sky-800 bg-clip-text text-transparent inline-block"
              />
            </h1>

            {/* Editable Subtitle */}
            <div className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              <EditableText
                value={settings.heroSubtitle}
                onSave={(val) => updateField("heroSubtitle", val)}
                type="textarea"
                isEditable={isEditable}
                label="Subjudul Hero"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={onExplore}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-emerald-600 text-white font-bold text-base hover:bg-emerald-700 shadow-lg shadow-emerald-200/50 transition-all duration-300 transform active:scale-95 group cursor-pointer"
              >
                <span>{settings.ctaTextPrimary}</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={onSubmitProduct}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-slate-800 border border-slate-250 hover:border-emerald-500 hover:text-emerald-700 font-bold text-base transition-all duration-300 transform active:scale-95 shadow-sm hover:shadow-md cursor-pointer"
              >
                <BookOpen size={18} />
                <span>{settings.ctaTextSecondary}</span>
              </button>
            </div>

            {/* Multi-Trust Badges */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100 text-slate-600">
              <div className="flex flex-col items-start gap-1">
                <span className="text-xl sm:text-2xl font-extrabold text-emerald-600 tracking-tight">100%</span>
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Karya Mahasiswa UTU</span>
              </div>
              <div className="flex flex-col items-start gap-1">
                <span className="text-xl sm:text-2xl font-extrabold text-teal-600 tracking-tight">Sinergi</span>
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">Agro-Marine Lokal</span>
              </div>
            </div>

            {/* Live CMS Background Image Controller (Nature BG) */}
            {isEditable && (
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-emerald-200 shadow-md text-left space-y-3 mt-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-black text-emerald-950 uppercase tracking-wider">
                    <Settings2 size={14} className="text-emerald-600" />
                    Atur Gambar Latar Belakang Hero (Nature BG)
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Toggle Button */}
                    <button
                      onClick={() => updateField("showHeroBgImage", !settings.showHeroBgImage)}
                      className={`px-2 py-1 text-[10px] font-black rounded-lg cursor-pointer transition-all ${
                        settings.showHeroBgImage
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-slate-100 text-slate-500 border border-slate-250"
                      }`}
                    >
                      {settings.showHeroBgImage ? "🟢 Aktif" : "🔴 Nonaktif"}
                    </button>
                    {/* Reset Button */}
                    <button
                      onClick={() => {
                        onUpdateSettings({
                          ...settings,
                          heroBgImageUrl: "/src/assets/images/utu_agro_marine_bg_1783657513797.jpg",
                          showHeroBgImage: true
                        });
                      }}
                      className="p-1 rounded-lg bg-slate-50 hover:bg-slate-150 text-slate-600 hover:text-slate-800 border border-slate-250 transition-all cursor-pointer"
                      title="Reset ke Gambar Alam Bawaan"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>
                </div>

                {settings.showHeroBgImage && (
                  <div className="space-y-2 animate-fade-in">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={settings.heroBgImageUrl || ""}
                        disabled={isBgUploading}
                        onChange={(e) => updateField("heroBgImageUrl", e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 text-slate-800 rounded-lg outline-none text-xs font-semibold shadow-inner focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50"
                        placeholder="Tautan Gambar Alam (HTTPS)..."
                      />
                      <input
                        type="file"
                        ref={bgInputRef}
                        accept="image/*"
                        disabled={isBgUploading}
                        onChange={handleBgFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => bgInputRef.current?.click()}
                        disabled={isBgUploading}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-black rounded-lg cursor-pointer transition-all flex-shrink-0 ${
                          isBgUploading 
                            ? "bg-slate-400 cursor-not-allowed" 
                            : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                      >
                        <Upload size={12} className={isBgUploading ? "animate-bounce" : ""} />
                        <span>{isBgUploading ? "Proses..." : "Pilih Foto"}</span>
                      </button>
                    </div>
                    <p className="text-[9px] text-slate-450 font-medium">
                      Aktifkan gambar latar belakang abstrak untuk menambahkan nuansa alam laut & pertanian pesisir Barat Aceh yang melengkapi estetika sans-serif modern, dengan kontras yang disesuaikan secara otomatis agar teks tetap mudah dibaca.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Permanent Image Slider & UTU Student Innovator Highlights */}
          <div className="lg:col-span-5 relative w-full flex flex-col gap-6 justify-start">
            
            {/* 1. Image Slider Stage (Always Visible) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 relative space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 group aspect-[4/3] w-full">
                {/* Slides */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={safeActiveIndex}
                      src={bannerImages[safeActiveIndex]}
                      alt={`SeaGrow Hero Banner ${safeActiveIndex + 1}`}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                </div>

                {/* Glass Gradient overlay - Deepened for high text legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent pointer-events-none" />

                {/* Active Innovator Profile Overlay on the Slide */}
                {slideInnovators[safeActiveIndex % slideInnovators.length] && (() => {
                  const currentInnovator = slideInnovators[safeActiveIndex % slideInnovators.length];
                  const matchedProduct = products.find((p) => {
                    const normPName = p.name.toLowerCase().replace(/[^a-z0-9]/g, "");
                    const normSlideName = currentInnovator.productName.toLowerCase().replace(/[^a-z0-9]/g, "");
                    
                    if (normPName.includes(normSlideName) || normSlideName.includes(normPName)) return true;
                    
                    // Fallback to distinct keywords matching
                    const keywords = ["pala", "chitoglucan", "algagrow", "rhizotea", "ecofeed"];
                    for (const kw of keywords) {
                      if (normPName.includes(kw) && normSlideName.includes(kw)) {
                        return true;
                      }
                    }
                    return false;
                  });

                  // Smart Article Matching: find corresponding article by product or innovator name
                  const matchedArticle = articles?.find((art) => {
                    const normTitle = art.title.toLowerCase();
                    const normContent = art.content.toLowerCase();
                    const normExcerpt = art.excerpt.toLowerCase();
                    
                    const normProdName = currentInnovator.productName.toLowerCase();
                    const prodParts = normProdName.split("-").map(p => p.trim());
                    const mainProdName = prodParts[0];
                    
                    const normName = currentInnovator.name.toLowerCase();
                    const nameParts = normName.split("&").map(n => n.trim());
                    const mainName = nameParts[0];

                    if (normTitle.includes(mainProdName) || normExcerpt.includes(mainProdName) || normContent.includes(mainProdName)) {
                      return true;
                    }
                    if (normTitle.includes(mainName) || normExcerpt.includes(mainName) || normContent.includes(mainName)) {
                      return true;
                    }
                    return false;
                  });

                  // Dynamically resolve names and descriptions based on live marketplace data
                  const displayProductName = matchedProduct ? matchedProduct.name : currentInnovator.productName;
                  const displayInnovatorName = matchedProduct ? matchedProduct.makerName : currentInnovator.name;
                  const displayMajor = matchedProduct ? matchedProduct.makerMajor : currentInnovator.major;
                  const displayImpact = matchedProduct ? matchedProduct.description : (matchedArticle ? matchedArticle.excerpt : currentInnovator.impact);

                  return (
                    <div className="absolute bottom-11 left-3 right-3 text-left z-10 pointer-events-auto">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={safeActiveIndex}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                          className="bg-slate-950/75 backdrop-blur-md border border-white/10 rounded-xl p-2.5 sm:p-3 text-white space-y-1 shadow-lg max-w-full"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {getInnovatorIcon(currentInnovator.iconName)}
                              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-emerald-400">
                                <EditableText
                                  value={currentInnovator.role}
                                  onSave={(val) => handleUpdateInnovator(safeActiveIndex, "role", val)}
                                  isEditable={isEditable}
                                  label="Peran / Spesialisasi"
                                />
                              </span>
                            </div>
                            <span className="text-[7px] sm:text-[8px] font-black bg-emerald-500/90 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider border border-emerald-400/20">
                              <EditableText
                                value={currentInnovator.badge || "Pencapaian"}
                                className="text-[7px] sm:text-[8px]"
                                onSave={(val) => handleUpdateInnovator(safeActiveIndex, "badge", val)}
                                isEditable={isEditable}
                                label="Prestasi / Penghargaan"
                              />
                            </span>
                          </div>

                          <div>
                            <h4 className="font-extrabold text-xs sm:text-sm text-white tracking-tight leading-tight">
                              <EditableText
                                value={displayProductName}
                                onSave={(val) => {
                                  handleUpdateInnovator(safeActiveIndex, "productName", val);
                                  if (matchedProduct && onUpdateProduct) {
                                    onUpdateProduct({
                                      ...matchedProduct,
                                      name: val
                                    });
                                  }
                                }}
                                isEditable={isEditable}
                                label="Nama Produk Inovasi"
                              />
                            </h4>
                            <p className="text-[9px] sm:text-[10px] text-slate-300 font-medium">
                              Inovator: <span className="font-bold text-white">
                                <EditableText
                                  value={displayInnovatorName}
                                  onSave={(val) => {
                                    handleUpdateInnovator(safeActiveIndex, "name", val);
                                    if (matchedProduct && onUpdateProduct) {
                                      onUpdateProduct({
                                        ...matchedProduct,
                                        makerName: val
                                      });
                                    }
                                  }}
                                  isEditable={isEditable}
                                  label="Nama Inovator"
                                />
                              </span> (
                              <EditableText
                                value={displayMajor}
                                onSave={(val) => {
                                  handleUpdateInnovator(safeActiveIndex, "major", val);
                                  if (matchedProduct && onUpdateProduct) {
                                    onUpdateProduct({
                                      ...matchedProduct,
                                      makerMajor: val
                                    });
                                  }
                                }}
                                isEditable={isEditable}
                                label="Jurusan / Fakultas"
                              />
                              )
                            </p>
                          </div>

                          <div className="text-[9px] sm:text-[10px] text-slate-200 leading-relaxed italic">
                            "
                            <EditableText
                              value={displayImpact}
                              onSave={(val) => {
                                handleUpdateInnovator(safeActiveIndex, "impact", val);
                                if (matchedProduct && onUpdateProduct) {
                                  onUpdateProduct({
                                    ...matchedProduct,
                                    description: val
                                  });
                                } else if (matchedArticle && onUpdateArticle) {
                                  onUpdateArticle({ ...matchedArticle, excerpt: val });
                                }
                              }}
                              type="textarea"
                              isEditable={isEditable}
                              label="Penjelasan Dampak Agro-Marine"
                            />
                            "
                          </div>

                          {isEditable && (
                            <div className="pt-1 mt-0.5">
                              <button
                                type="button"
                                disabled={isAnalyzingSlide}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAnalyzeSlideImage(currentInnovator, matchedProduct, matchedArticle);
                                }}
                                className={`w-full flex items-center justify-center gap-1 py-1 px-2 rounded-lg font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                                  isAnalyzingSlide
                                    ? "bg-emerald-500/50 text-white animate-pulse"
                                    : "bg-emerald-600/80 hover:bg-emerald-600 text-white border border-emerald-500/20 shadow-xs"
                                }`}
                              >
                                <Sparkles size={10} className={isAnalyzingSlide ? "animate-spin" : "text-amber-300 fill-amber-300"} />
                                <span>{isAnalyzingSlide ? "AI Membaca Gambar..." : "✨ AI Baca Gambar & Isi Otomatis"}</span>
                              </button>
                            </div>
                          )}

                          <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 mt-1">
                            {matchedProduct ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectProduct && onSelectProduct(matchedProduct);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-[9px] sm:text-[10px] font-black rounded-lg uppercase tracking-wider transition-all cursor-pointer shadow-md border border-emerald-400/20"
                              >
                                <span>🔍 Buka Detail & Ulasan</span>
                              </button>
                            ) : (
                              <span className="text-[9px] text-slate-400">Hubungi kami untuk info produk</span>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onExplore && onExplore();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 active:scale-95 text-white text-[8px] sm:text-[9px] font-black rounded-lg uppercase tracking-wider transition-all cursor-pointer shadow-sm border border-white/5"
                            >
                              <span>Katalog Marketplace</span>
                              <ArrowRight size={10} />
                            </button>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  );
                })()}

                {/* Manual Arrow Controls (only if > 1 slide) */}
                {bannerImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveSlideIndex((prev) => (prev === 0 ? bannerImages.length - 1 : prev - 1))}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white flex items-center justify-center hover:scale-105 transition-all shadow-md active:scale-95 cursor-pointer z-10"
                      title="Gambar Sebelumnya"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setActiveSlideIndex((prev) => (prev === bannerImages.length - 1 ? 0 : prev + 1))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white flex items-center justify-center hover:scale-105 transition-all shadow-md active:scale-95 cursor-pointer z-10"
                      title="Gambar Selanjutnya"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}

                {/* Bottom indicators and Play/Pause */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-3 py-1 rounded-full z-10 border border-white/10">
                  {bannerImages.length > 1 && (
                    <button
                      onClick={() => setIsAutoplayPaused(!isAutoplayPaused)}
                      className="text-white hover:text-emerald-400 transition-colors cursor-pointer"
                      title={isAutoplayPaused ? "Mulai Putar Otomatis" : "Jeda Putar Otomatis"}
                    >
                      {isAutoplayPaused ? <Play size={8} className="fill-current" /> : <Pause size={8} className="fill-current" />}
                    </button>
                  )}
                  
                  <div className="flex gap-1.5">
                    {bannerImages.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === safeActiveIndex ? "w-4.5 bg-emerald-500" : "w-2 bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Top-right count pill */}
                <div className="absolute top-3 right-3 bg-slate-900/70 backdrop-blur-md text-white text-[8px] font-black px-2 py-0.5 rounded-full border border-white/10 uppercase tracking-widest z-10">
                  Slide {safeActiveIndex + 1} / {bannerImages.length}
                </div>
              </div>

              {/* Direct image edit control in CMS mode */}
              {isEditable ? (
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-4 text-left animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <ImageIcon size={14} className="text-emerald-600" />
                      Kelola Slide Banner ({bannerImages.length}/5)
                    </span>
                    {bannerImages.length < 5 && (
                      <button
                        type="button"
                        onClick={handleAddSlide}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all active:scale-95 shadow-xs cursor-pointer"
                      >
                        <Plus size={10} />
                        <span>Tambah Slide</span>
                      </button>
                    )}
                  </div>

                  {/* Hidden Slide upload element */}
                  <input
                    type="file"
                    ref={slideInputRef}
                    accept="image/*"
                    onChange={handleSlideFileChange}
                    className="hidden"
                  />

                  {/* Slide list */}
                  <div className="space-y-2.5">
                    {bannerImages.map((imgUrl, idx) => {
                      const isCurrent = idx === safeActiveIndex;
                      const isUploading = uploadingSlideIndex === idx;
                      return (
                        <div
                          key={idx}
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`p-2.5 rounded-xl border transition-all ${
                            isCurrent
                              ? "bg-white border-emerald-500 shadow-sm"
                              : "bg-white/40 hover:bg-white border-slate-200/60"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {/* Thumbnail */}
                            <div className="w-12 h-9 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100">
                              <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                            </div>

                            {/* Form Field */}
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                                  Slide {idx + 1} {idx === 0 && <span className="text-emerald-600">(Utama)</span>}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setUploadingSlideIndex(idx);
                                      setTimeout(() => slideInputRef.current?.click(), 50);
                                    }}
                                    disabled={isUploading}
                                    className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-0.5 disabled:opacity-50 cursor-pointer"
                                  >
                                    <Upload size={10} />
                                    {isUploading ? "Unggah..." : "Ganti"}
                                  </button>
                                  {bannerImages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSlide(idx);
                                      }}
                                      className="text-[10px] font-bold text-rose-500 hover:text-rose-700 flex items-center gap-0.5 cursor-pointer"
                                      title="Hapus slide ini"
                                    >
                                      <Trash2 size={10} />
                                      Hapus
                                    </button>
                                  )}
                                </div>
                              </div>
                              <input
                                type="text"
                                value={imgUrl}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => handleUpdateSlideUrl(idx, e.target.value)}
                                placeholder="Tautan gambar HTTPS..."
                                className="w-full px-2 py-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-md outline-none text-[11px] font-semibold focus:bg-white focus:border-emerald-500 transition-colors"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Universitas Teuku Umar Meulaboh
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Inkubasi bisnis & riset maritim masa depan Aceh Barat.
                  </p>
                </div>
              )}
            </div>

            {/* 3. Collapsible Logo Philosophy Drawer (To keep the symbolism available but tucked away) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden text-left">
              <button
                onClick={() => setIsPhilosophyOpen(!isPhilosophyOpen)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer focus:outline-none animate-fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-sky-50 text-sky-600 rounded-lg">
                    <Droplet size={14} />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
                      🌊 Filosofi Logo SeaGrow
                    </h5>
                    <p className="text-[9px] text-slate-400 font-medium">
                      Simbolisme dan Visi Pembangunan Berkelanjutan
                    </p>
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: isPhilosophyOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-slate-400"
                >
                  <ChevronDown size={16} />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isPhilosophyOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="border-t border-slate-100 bg-slate-50/30 overflow-hidden"
                  >
                    <div className="p-4 space-y-3">
                      {philosophyItems.map((item) => {
                        const isExpanded = activePhilosophy === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={() => setActivePhilosophy(isExpanded ? null : item.id)}
                            className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-300 ${
                              isExpanded
                                ? `${item.bgColor} border-2 ring-1 ring-emerald-500/10`
                                : "border-slate-100 bg-white hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className={`font-extrabold text-xs tracking-tight ${item.textColor}`}>
                                {item.title}
                              </span>
                              <span className="text-slate-400 text-[10px]">
                                {isExpanded ? (
                                  <span className="flex items-center gap-1 text-emerald-600 font-bold bg-emerald-100/50 px-2.5 py-0.5 rounded-full">
                                    <EyeOff size={10} /> Tutup
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-slate-500 font-bold bg-slate-100 px-2.5 py-0.5 rounded-full">
                                    <Eye size={10} /> Pelajari
                                  </span>
                                )}
                              </span>
                            </div>
                            
                            {!isExpanded && (
                              <p className="text-[11px] text-slate-500 mt-1 font-medium line-clamp-1">
                                {item.short}
                              </p>
                            )}

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="text-[11px] sm:text-xs text-slate-600 leading-relaxed mt-2.5 border-t border-slate-100/50 pt-2.5">
                                    <EditableText
                                      value={settings[item.descKey]}
                                      onSave={(val) => updateField(item.descKey, val)}
                                      type="textarea"
                                      isEditable={isEditable}
                                      label={`Filosofi ${item.title}`}
                                    />
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}

                      {/* Dynamic Philosophy Quote */}
                      <div className="pt-3 border-t border-slate-100 text-center">
                        <div className="text-[10px] italic text-slate-500 font-semibold bg-white border border-slate-150 rounded-xl py-2.5 px-3 leading-relaxed">
                          <EditableText
                            value={settings.philosophyTagline}
                            onSave={(val) => updateField("philosophyTagline", val)}
                            type="input"
                            isEditable={isEditable}
                            label="Motto / Slogan Filosofi"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
