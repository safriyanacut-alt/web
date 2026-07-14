import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  X,
  FileText,
  Sparkles,
  ArrowRight,
  BookOpen,
  ShoppingBag,
  Award,
  Tag,
  ChevronRight
} from "lucide-react";
import { Product, Article } from "../types";
import { formatRupiah, getBadgeDetails } from "../utils/productUtils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  articles: Article[];
  onSelectProduct: (product: Product) => void;
  onSelectArticle: (articleId: string) => void;
}

const POPULAR_SEARCHES = [
  "Minyak Pala",
  "Rumput Laut",
  "Pupuk Organik",
  "Teh Mangrove",
  "Wirausaha",
  "Olahan Makanan",
  "Agro-Marine"
];

export default function SearchModal({
  isOpen,
  onClose,
  products,
  articles,
  onSelectProduct,
  onSelectArticle
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Smart multi-keyword filtering
  const getFilteredItems = () => {
    if (!query.trim()) {
      return { filteredProducts: [], filteredArticles: [] };
    }

    const keywords = query.toLowerCase().split(/\s+/).filter(Boolean);

    const filteredProducts = products.filter((p) => {
      // Don't show pending products
      if (p.status === "Pending") return false;

      const searchableString = [
        p.name,
        p.description,
        p.category,
        p.makerName,
        p.makerMajor,
        p.origin,
        p.fundingSource,
        ...(p.awards || [])
      ]
        .join(" ")
        .toLowerCase();

      return keywords.every((kw) => searchableString.includes(kw));
    });

    const filteredArticles = articles.filter((a) => {
      const searchableString = [
        a.title,
        a.excerpt,
        a.content,
        a.category,
        a.author
      ]
        .join(" ")
        .toLowerCase();

      return keywords.every((kw) => searchableString.includes(kw));
    });

    return { filteredProducts, filteredArticles };
  };

  const { filteredProducts, filteredArticles } = getFilteredItems();
  const hasResults = filteredProducts.length > 0 || filteredArticles.length > 0;
  const isQueryActive = query.trim().length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-10 sm:pt-24 px-4 pb-4">
          
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/75 transition-opacity"
          />

          {/* Search Box Card Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[75vh]"
          >
            
            {/* Search Input Bar */}
            <div className="relative border-b border-slate-100 px-6 py-4 flex items-center gap-3 bg-slate-50/50">
              <Search className="text-emerald-600 flex-shrink-0 animate-pulse" size={22} />
              
              <input
                ref={inputRef}
                type="text"
                placeholder="Cari inovasi produk, pembuat, kategori, atau artikel edukasi..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-slate-850 font-semibold placeholder-slate-400 focus:outline-none text-base sm:text-lg"
              />

              {/* Clear button or shortcut indicator */}
              {isQueryActive ? (
                <button
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="p-1 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="hidden sm:inline-block text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-xs uppercase">
                  ESC
                </span>
              )}

              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer border border-transparent hover:border-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Results / Suggestions Panel */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {!isQueryActive && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Popular Searches */}
                  <div>
                    <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 mb-3">
                      <Tag size={12} className="text-emerald-500" />
                      Rekomendasi Pencarian Populer
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          onClick={() => {
                            setQuery(term);
                            inputRef.current?.focus();
                          }}
                          className="px-3.5 py-2 text-xs font-bold text-slate-600 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100 hover:border-emerald-200 transition-all duration-200 cursor-pointer active:scale-95"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Highlights / Features Spot */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-teal-500/10 border border-emerald-500/10 flex items-start gap-3">
                    <Sparkles className="text-emerald-600 flex-shrink-0 mt-0.5" size={18} />
                    <div>
                      <h5 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wide">
                        Pencarian Agro-Marine Cerdas
                      </h5>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Ketik nama kelompok mahasiswa, program pendanaan (seperti <span className="font-semibold text-slate-700">PMW</span> atau <span className="font-semibold text-slate-700">PKM-K</span>), atau penghargaan nasional seperti <span className="font-semibold text-slate-700">PIMNAS</span> untuk langsung menelusuri ekosistem inovasi UTU.
                      </p>
                    </div>
                  </div>

                </div>
              )}

              {isQueryActive && !hasResults && (
                <div className="text-center py-10 space-y-3">
                  <span className="text-4xl block">🔍</span>
                  <h4 className="text-slate-800 font-bold text-base">Tidak Ada Hasil Ditemukan</h4>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                    Tidak dapat menemukan produk atau artikel yang cocok dengan kata kunci <span className="font-black text-slate-700">"{query}"</span>. Coba periksa ejaan atau gunakan istilah lain.
                  </p>
                  <button
                    onClick={() => setQuery("")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-250 text-slate-700 text-xs font-black rounded-xl transition-all cursor-pointer"
                  >
                    Setel Ulang Pencarian
                  </button>
                </div>
              )}

              {isQueryActive && hasResults && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                  
                  {/* Left Side: Products Results */}
                  <div className="space-y-4 pr-0 md:pr-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                        <ShoppingBag size={12} className="text-emerald-500" />
                        Inovasi Produk ({filteredProducts.length})
                      </h4>
                      {filteredProducts.length > 4 && (
                        <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                          Menampilkan 4 Teratas
                        </span>
                      )}
                    </div>

                    {filteredProducts.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">Tidak ada produk yang cocok.</p>
                    ) : (
                      <div className="space-y-3">
                        {filteredProducts.slice(0, 4).map((p) => {
                          const badgeInfo = getBadgeDetails(p.badge);
                          return (
                            <div
                              key={p.id}
                              onClick={() => {
                                onSelectProduct(p);
                                onClose();
                              }}
                              className="group p-3 rounded-2xl border border-slate-100 hover:border-emerald-200 bg-white hover:bg-emerald-50/20 transition-all duration-200 cursor-pointer flex gap-3"
                            >
                              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
                                <img
                                  src={p.imageUrl}
                                  alt={p.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0 flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[9px] font-extrabold text-emerald-600 uppercase tracking-wider truncate">
                                      {p.category}
                                    </span>
                                    {badgeInfo && (
                                      <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                        {p.badge}
                                      </span>
                                    )}
                                  </div>
                                  <h5 className="font-extrabold text-slate-800 text-xs sm:text-sm truncate group-hover:text-emerald-700 transition-colors">
                                    {p.name}
                                  </h5>
                                  <p className="text-[10px] text-slate-400 truncate font-semibold">
                                    Oleh: {p.makerName}
                                  </p>
                                </div>
                                <div className="text-xs font-black text-slate-900 mt-1">
                                  {formatRupiah(p.price)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Side: Articles Results */}
                  <div className="space-y-4 pt-4 md:pt-0 pl-0 md:pl-6">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                        <BookOpen size={12} className="text-emerald-500" />
                        Artikel & Edu-Pustaka ({filteredArticles.length})
                      </h4>
                      {filteredArticles.length > 4 && (
                        <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                          Menampilkan 4 Teratas
                        </span>
                      )}
                    </div>

                    {filteredArticles.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">Tidak ada artikel yang cocok.</p>
                    ) : (
                      <div className="space-y-3">
                        {filteredArticles.slice(0, 4).map((a) => (
                          <div
                            key={a.id}
                            onClick={() => {
                              onSelectArticle(a.id);
                              onClose();
                            }}
                            className="group p-3 rounded-2xl border border-slate-100 hover:border-emerald-200 bg-white hover:bg-emerald-50/20 transition-all duration-200 cursor-pointer flex gap-3"
                          >
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
                              <img
                                src={a.imageUrl}
                                alt={a.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="min-w-0 flex-1 flex flex-col justify-between">
                              <div>
                                <span className="text-[9px] font-extrabold text-emerald-600 uppercase tracking-wider">
                                  {a.category}
                                </span>
                                <h5 className="font-extrabold text-slate-800 text-xs sm:text-sm line-clamp-1 group-hover:text-emerald-700 transition-colors">
                                  {a.title}
                                </h5>
                                <p className="text-[10px] text-slate-450 line-clamp-1 leading-relaxed">
                                  {a.excerpt}
                                </p>
                              </div>
                              <div className="flex items-center justify-between mt-1 text-[9px] font-bold text-slate-400 uppercase">
                                <span>{a.author}</span>
                                <span>{a.readTime}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>

            {/* Footer helper shortcuts info */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-3 text-slate-400 text-[10px] uppercase font-bold tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sparkles size={11} className="text-amber-500 fill-amber-500 animate-pulse" />
                <span>Pencarian Terkoneksi Langsung</span>
              </span>
              <span className="hidden sm:inline">
                Klik produk untuk melihat detail • Klik artikel untuk membaca pustaka
              </span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
