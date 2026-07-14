import React, { useState, useRef, useEffect } from "react";
import { Search, ShoppingCart, Eye, Plus, Edit3, Trash2, Award, Star, ShieldCheck, ChevronLeft, ChevronRight, Play, Pause, Upload, RotateCcw, Settings2, Sparkles, Sprout, Anchor, Cpu, HeartHandshake } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product, BadgeType, HomepageSettings } from "../types";
import { formatRupiah, getBadgeDetails } from "../utils/productUtils";
import { compressAndResizeImage } from "../utils/image";
import ProductImage from "./ProductImage";

export { formatRupiah, getBadgeDetails };

interface MarketplaceProps {
  products: Product[];
  onAddProduct: (newProd: Product) => void;
  onUpdateProduct: (updatedProd: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddToCart: (prod: Product) => void;
  onSelectProduct: (prod: Product) => void;
  isEditable: boolean;
  onOpenSubmitForm: () => void;
  settings: HomepageSettings;
  onUpdateSettings: (newSettings: HomepageSettings) => void;
}

export default function Marketplace({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddToCart,
  onSelectProduct,
  isEditable,
  onOpenSubmitForm,
  settings,
  onUpdateSettings
}: MarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedStatus, setSelectedStatus] = useState("Semua");
  const [confirmingProductId, setConfirmingProductId] = useState<string | null>(null);

  // Slideshow States & Fallbacks
  const slideInputRef = useRef<HTMLInputElement>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState<boolean>(false);
  const [isSlideUploading, setIsSlideUploading] = useState(false);
  const [uploadingSlideIndex, setUploadingSlideIndex] = useState<number | null>(null);

  const bannerImages = settings.heroBannerImages && settings.heroBannerImages.length > 0
    ? settings.heroBannerImages
    : [settings.heroImageUrl || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800"];

  const safeActiveIndex = Math.min(activeSlideIndex, bannerImages.length - 1);

  // Pre-defined student innovators mapped per-slide to the image banner
  const slideInnovators = [
    {
      name: "Yusuf Al-Farabi & Tim",
      major: "Agroteknologi (FP UTU)",
      productName: "Minyak Pala Meulaboh Premium",
      role: "Inovator Utama",
      impact: "Mengekstrak biji pala pilihan Meulaboh menggunakan cold-press untuk menghasilkan minyak terapi beraroma menenangkan sekaligus menaikkan taraf hidup kelompok tani lokal.",
      badge: "Juara 1 Inovasi Aceh 2025",
      icon: <Sprout size={12} className="text-emerald-400" />
    },
    {
      name: "Siti Aminah & Kelompok",
      major: "Teknologi Hasil Perikanan (FPIK UTU)",
      productName: "ChitoGlucan - Krupuk Rumput Laut Kitosan",
      role: "Biotech & Food Processing Lead",
      impact: "Mendaur ulang limbah kulit udang vaname menjadi bahan kitosan murni sebagai pengawet alami & penguat kalsium krupuk rumput laut bernutrisi tinggi.",
      badge: "PIMNAS 38 Gold Medal",
      icon: <Anchor size={12} className="text-blue-400" />
    },
    {
      name: "Rian Hidayat & Tim Riset",
      major: "Akuakultur (FPIK UTU)",
      productName: "AlgaGrow - Pupuk Organik Ekstrak Alga",
      role: "Agro-Marine Bio-Technology Lead",
      impact: "Mengolah kandungan fitohormon dari alga cokelat Sargassum sp. yang melimpah di pesisir Meulaboh menjadi produk pupuk cair bermutu tinggi.",
      badge: "Top 10 Startup Inovatif UTU",
      icon: <Cpu size={12} className="text-cyan-400" />
    },
    {
      name: "Laila Wardani & Tim",
      major: "Ilmu Kelautan (FPIK UTU)",
      productName: "RhizoTea - Teh Celup Daun Mangrove",
      role: "Eco-Entrepreneurship Lead",
      impact: "Memanfaatkan khasiat senyawa polifenol aktif dari pucuk daun Rhizophora mucronata Meulaboh menjadi teh seduh herbal penangkal radikal bebas.",
      badge: "WYIE 2025 Silver Medal",
      icon: <HeartHandshake size={12} className="text-amber-400" />
    },
    {
      name: "Muhammad Farhan",
      major: "Perikanan & Peternakan (FPIK UTU)",
      productName: "EcoFeed - Pakan Ikan Sidat",
      role: "Marine Biotech Specialist",
      impact: "Memformulasikan tepung ikan rucah pesisir Meulaboh bersama tepung maggot BSF menjadi pelet apung berprotein tinggi penekan biaya pakan budidaya.",
      badge: "Paten Sederhana Terdaftar",
      icon: <Sparkles size={12} className="text-pink-400" />
    }
  ];

  // Auto-sliding effect
  useEffect(() => {
    if (isAutoplayPaused || isEditable) return;
    if (bannerImages.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % bannerImages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [bannerImages, isAutoplayPaused, isEditable]);

  // CMS Helper Functions for Slide Management
  const updateField = (key: keyof HomepageSettings, value: string | boolean | string[]) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  const handleUpdateSlideUrl = (index: number, newUrl: string) => {
    const updatedImages = [...bannerImages];
    updatedImages[index] = newUrl;
    updateField("heroBannerImages", updatedImages);
  };

  const handleSlideUploadClick = (index: number) => {
    setUploadingSlideIndex(index);
    slideInputRef.current?.click();
  };

  const handleSlideFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadingSlideIndex !== null) {
      try {
        setIsSlideUploading(true);
        const compressed = await compressAndResizeImage(file, 1000, 600, 0.7);
        const updatedImages = [...bannerImages];
        updatedImages[uploadingSlideIndex] = compressed;
        updateField("heroBannerImages", updatedImages);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses file banner.");
      } finally {
        setIsSlideUploading(false);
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
    updateField("heroBannerImages", updatedImages);
    setActiveSlideIndex(updatedImages.length - 1);
  };

  const handleDeleteSlide = (indexToDelete: number) => {
    if (bannerImages.length <= 1) {
      alert("Minimal harus memiliki 1 gambar banner.");
      return;
    }
    const updatedImages = bannerImages.filter((_, idx) => idx !== indexToDelete);
    updateField("heroBannerImages", updatedImages);
    setActiveSlideIndex(0);
  };

  // Get unique categories for filtering
  const categories = ["Semua", ...Array.from(new Set(products.map((p) => p.category)))];
  const statuses = ["Semua", "Ready Stock", "Pre-Order"];

  // Filter products based on inputs
  const filteredProducts = products.filter((product) => {
    // Hide pending products from general marketplace catalog
    if (product.status === "Pending") return false;

    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.makerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Semua" || product.category === selectedCategory;
    const matchesStatus = selectedStatus === "Semua" || product.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="py-12 bg-slate-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Marketplace Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Katalog Karya Inovasi Mahasiswa UTU
          </h2>
          <p className="text-slate-500 mt-2 text-base">
            Dukung kewirausahaan mahasiswa lokal Meulaboh dengan membeli produk agro-marine yang berorientasi lingkungan dan pemberdayaan masyarakat.
          </p>
        </div>

        {/* DYNAMIC PROMOTIONAL BANNER AD SLIDER (Sponsor & Inovasi Pilihan) */}
        <div className="mb-12 relative w-full flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <Sparkles size={12} className="text-amber-500 animate-spin-slow" />
              Inovasi Utama & Sponsor Unggulan (Ad)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsAutoplayPaused(!isAutoplayPaused)}
                className="p-1 rounded-md bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-600 border border-slate-200 transition-all text-[10px] flex items-center gap-1 font-bold"
                title={isAutoplayPaused ? "Putar slide otomatis" : "Jeda slide otomatis"}
              >
                {isAutoplayPaused ? <Play size={10} /> : <Pause size={10} />}
                <span>{isAutoplayPaused ? "Play" : "Pause"}</span>
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 aspect-[21/9] sm:aspect-[16/7] md:aspect-[16/6] w-full shadow-xs group">
            {/* Slide Images */}
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={safeActiveIndex}
                  src={bannerImages[safeActiveIndex]}
                  alt={`Promotional Banner ${safeActiveIndex + 1}`}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: "easeInOut" }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>

            {/* Deepened Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/50 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

            {/* Sponsored Badge */}
            <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-lg text-[8px] font-extrabold uppercase tracking-widest text-emerald-400 shadow-sm z-20">
              ⚡ FEATURED INOVASI
            </div>

            {/* Slide Info Overlay */}
            {slideInnovators[safeActiveIndex % slideInnovators.length] && (() => {
              const currentInnovator = slideInnovators[safeActiveIndex % slideInnovators.length];
              const matchedProduct = products.find((p) => {
                const normPName = p.name.toLowerCase();
                const normSlideName = currentInnovator.productName.toLowerCase();
                return normPName.includes(normSlideName) || normSlideName.includes(normPName);
              });

              return (
                <div className="absolute inset-y-0 left-0 w-full sm:w-2/3 md:w-1/2 flex flex-col justify-center p-6 sm:p-8 md:p-10 text-left z-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={safeActiveIndex}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-1.5 sm:space-y-2 md:space-y-3 text-white"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/65 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                          {currentInnovator.icon}
                          {currentInnovator.role}
                        </span>
                        {currentInnovator.badge && (
                          <span className="text-[7px] sm:text-[8px] font-bold bg-white/10 text-white border border-white/10 px-2 py-0.5 rounded-md uppercase tracking-wide">
                            🏆 {currentInnovator.badge}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5 sm:space-y-1">
                        <h3 className="font-black text-sm sm:text-lg md:text-xl lg:text-2xl text-white tracking-tight leading-tight line-clamp-1">
                          {currentInnovator.productName}
                        </h3>
                        <p className="text-[9px] sm:text-xs text-slate-300 font-semibold">
                          Karya: <span className="text-white font-black">{currentInnovator.name}</span> ({currentInnovator.major})
                        </p>
                      </div>

                      <p className="text-[9px] sm:text-[11px] text-slate-200 leading-relaxed italic line-clamp-2 sm:line-clamp-3">
                        "{currentInnovator.impact}"
                      </p>

                      <div className="pt-2 sm:pt-3 flex items-center gap-3">
                        {matchedProduct ? (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(matchedProduct)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-[9px] sm:text-xs font-black rounded-xl uppercase tracking-wider transition-all cursor-pointer shadow-md border border-emerald-500/25"
                          >
                            <span>Lihat Produk</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold">Produk Tersedia di Toko</span>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              );
            })()}

            {/* Manual Controls */}
            {bannerImages.length > 1 && (
              <>
                <button
                  onClick={() => setActiveSlideIndex((prev) => (prev === 0 ? bannerImages.length - 1 : prev - 1))}
                  className="absolute left-4 bottom-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 w-8 h-8 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md text-white flex items-center justify-center hover:scale-105 transition-all shadow-md active:scale-95 cursor-pointer z-10"
                  title="Slide Sebelumnya"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setActiveSlideIndex((prev) => (prev === bannerImages.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 bottom-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 w-8 h-8 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md text-white flex items-center justify-center hover:scale-105 transition-all shadow-md active:scale-95 cursor-pointer z-10"
                  title="Slide Selanjutnya"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}

            {/* Slide Pagination Dots */}
            {bannerImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
                {bannerImages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-350 cursor-pointer ${
                      idx === safeActiveIndex ? "w-5 bg-emerald-500" : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                    title={`Ke slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* CMS Slide Management (Only visible in editable mode) */}
          {isEditable && (
            <div className="bg-white/95 border border-emerald-200 rounded-2xl p-4 shadow-xs space-y-3 text-left">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Settings2 size={14} className="text-emerald-600" />
                    Kelola Slide Banner Promosi ({bannerImages.length}/5)
                  </h4>
                  <p className="text-[10px] text-slate-450 mt-0.5 font-medium">
                    Slide ini bertindak sebagai iklan di atas marketplace. Ubah gambar, ganti foto, atau tambahkan hingga 5 slide!
                  </p>
                </div>
                {bannerImages.length < 5 && (
                  <button
                    onClick={handleAddSlide}
                    className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-[10px] px-2.5 py-1.5 rounded-lg border border-emerald-200 transition-all cursor-pointer shadow-2xs"
                  >
                    <Plus size={10} />
                    Tambah Slide
                  </button>
                )}
              </div>

              {/* Slide URL & Image Upload Grid */}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {bannerImages.map((imgUrl, idx) => {
                  const isUploadingThis = isSlideUploading && uploadingSlideIndex === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        idx === safeActiveIndex
                          ? "bg-emerald-50/40 border-emerald-400/80 ring-2 ring-emerald-400/10"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                          {idx + 1}
                        </div>
                        <span className="text-[10px] font-black uppercase text-slate-500 flex-1">
                          Slide {idx + 1} {idx === safeActiveIndex && "🟢 Aktif"}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSlideUploadClick(idx);
                            }}
                            className="text-[9px] font-bold text-emerald-600 hover:text-emerald-800 bg-white border border-slate-200 px-1.5 py-0.5 rounded cursor-pointer"
                          >
                            {isUploadingThis ? "Proses..." : "Ganti"}
                          </button>
                          {bannerImages.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSlide(idx);
                              }}
                              className="text-[9px] font-bold text-rose-500 hover:text-rose-700 bg-white border border-slate-200 p-0.5 rounded cursor-pointer"
                              title="Hapus Slide"
                            >
                              <Trash2 size={10} />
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
                        className="w-full px-2 py-1 bg-white border border-slate-200 text-slate-800 rounded-lg outline-none text-[10px] font-semibold focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Hidden file input */}
              <input
                type="file"
                ref={slideInputRef}
                accept="image/*"
                disabled={isSlideUploading}
                onChange={handleSlideFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>


        {/* Filter & Search Bar Block */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Cari produk, inovator, atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-sm font-semibold shadow-inner"
            />
          </div>

          {/* Category & Status Badges Filters */}
          <div className="flex flex-wrap gap-2 items-center w-full md:w-auto justify-start md:justify-end">
            
            {/* Category Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase">Kategori:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-slate-700 font-bold text-xs outline-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent text-slate-700 font-bold text-xs outline-none cursor-pointer"
              >
                {statuses.map((stat) => (
                  <option key={stat} value={stat}>
                    {stat}
                  </option>
                ))}
              </select>
            </div>

            {/* Add product quick CTA when CMS is active */}
            {isEditable && (
              <button
                onClick={onOpenSubmitForm}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer ml-2"
              >
                <Plus size={14} /> Tambah Produk Baru
              </button>
            )}

          </div>
        </div>

        {/* Catalog Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-xl mx-auto">
            <span className="text-4xl">🔍</span>
            <h3 className="text-lg font-bold text-slate-800 mt-4">Produk tidak ditemukan</h3>
            <p className="text-slate-500 text-sm mt-1 px-6">
              Coba gunakan kata kunci pencarian lain atau ganti filter kategori/status Anda.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
                setSelectedStatus("Semua");
              }}
              className="mt-6 px-5 py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-extrabold text-xs rounded-xl transition-all"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {filteredProducts.map((product) => {
              const badgeInfo = getBadgeDetails(product.badge);
              return (
                <div
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-md border border-slate-100 p-4 flex flex-col h-full cursor-pointer transition-all duration-300 relative"
                >
                  
                  {/* Image Container with Badges */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100 rounded-xl mb-4">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Pre-Order / Ready Stock Status Badge */}
                    <span
                      className={`absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-black rounded-full shadow-sm uppercase tracking-wide border ${
                        product.status === "Ready Stock"
                          ? "bg-emerald-600 text-white border-emerald-700"
                          : "bg-cyan-500 text-white border-cyan-600"
                      }`}
                    >
                      {product.status}
                    </span>

                    {/* Award Achievement Badge (Crucial Specification) */}
                    {badgeInfo && (
                       <span
                         className={`absolute top-3 right-3 z-10 px-2.5 py-1 text-[10px] font-black rounded-full shadow-sm border ${badgeInfo.class}`}
                       >
                         {badgeInfo.label}
                       </span>
                    )}

                    {/* CMS Fast Controls Overlay */}
                    {isEditable && (
                      <div
                        className="absolute inset-0 bg-slate-900/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-20 rounded-xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProduct(product);
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="p-2.5 bg-white hover:bg-emerald-50 text-emerald-700 rounded-full shadow-lg transition-all transform hover:scale-110 cursor-pointer"
                          title="Edit Detil Produk"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirmingProductId === product.id) {
                              onDeleteProduct(product.id);
                              setConfirmingProductId(null);
                            } else {
                              setConfirmingProductId(product.id);
                            }
                          }}
                          onMouseLeave={() => setConfirmingProductId(null)}
                          className={`p-2.5 rounded-full shadow-lg transition-all transform hover:scale-110 cursor-pointer text-xs font-black ${
                            confirmingProductId === product.id
                              ? "bg-rose-600 text-white animate-pulse scale-105"
                              : "bg-white hover:bg-rose-50 text-rose-600"
                          }`}
                          title={confirmingProductId === product.id ? "Klik sekali lagi untuk menghapus" : "Hapus Produk"}
                        >
                          {confirmingProductId === product.id ? "Yakin?" : <Trash2 size={16} />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      {/* Category & Major info */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                          {product.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold truncate max-w-[150px]">
                          {product.makerMajor}
                        </span>
                      </div>

                      {/* Name */}
                      <h3 className="font-extrabold text-slate-800 text-base group-hover:text-emerald-700 transition-colors line-clamp-1 mb-1">
                        {product.name}
                      </h3>

                      {/* Maker Name */}
                      <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5 mb-2.5">
                        <span className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                        Oleh: {product.makerName}
                      </p>

                      {/* Description */}
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                        {product.description}
                      </p>
                    </div>

                    {/* Price & Add to Cart Container */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Harga</span>
                        <span className="text-base font-black text-slate-900">
                          {formatRupiah(product.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Quick View Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-800 text-xs font-black rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-2xs"
                          title="Lihat Detail, Ulasan & Komentar"
                        >
                          <Eye size={13} className="text-emerald-600 animate-pulse" />
                          <span>Detail & Ulasan</span>
                        </button>

                        {/* Add to Cart */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(product);
                          }}
                          className="inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white transition-all transform hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
                          title="Masukkan Keranjang"
                        >
                          <ShoppingCart size={16} />
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
}
