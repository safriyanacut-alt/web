import React, { useState } from "react";
import { MessageSquare, Star, Plus, Trash2, Award, Quote, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import EditableText from "./EditableText";
import { Product } from "../types";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  product: string;
  rating: number;
  avatarUrl: string;
}

interface ConsumerTestimonialsProps {
  isEditable: boolean;
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
  testimonials: Testimonial[];
  onUpdateTestimonials: (newTestimonials: Testimonial[]) => void;
}

export default function ConsumerTestimonials({
  isEditable,
  products = [],
  onSelectProduct,
  testimonials,
  onUpdateTestimonials
}: ConsumerTestimonialsProps) {
  const saveTestimonialsToStorage = (updated: Testimonial[]) => {
    onUpdateTestimonials(updated);
  };

  const handleUpdateField = (id: string, field: keyof Testimonial, value: any) => {
    const updated = testimonials.map((t) => {
      if (t.id === id) {
        return { ...t, [field]: value };
      }
      return t;
    });
    saveTestimonialsToStorage(updated);
  };

  const handleAddTestimonial = () => {
    const randomIdNum = Math.floor(Math.random() * 1000);
    const newTestimonial: Testimonial = {
      id: `testi-${Date.now()}`,
      name: "Konsumen Baru",
      role: "Mitra / Pembeli Agro-Marine",
      text: "Tulis ulasan kepuasan konsumen Anda di sini. Jelaskan seberapa terbantunya mereka dengan produk hilirisasi UTU Meulaboh.",
      product: "Pilih Produk Terkait",
      rating: 5,
      avatarUrl: `https://images.unsplash.com/photo-${randomIdNum % 2 === 0 ? "1534528741775-53994a69daeb" : "1500648767791-00dcc994a43e"}?auto=format&fit=crop&q=80&w=150`
    };
    saveTestimonialsToStorage([...testimonials, newTestimonial]);
  };

  const handleDeleteTestimonial = (id: string) => {
    const filtered = testimonials.filter((t) => t.id !== id);
    saveTestimonialsToStorage(filtered);
  };

  return (
    <section id="testimoni" className="py-16 bg-white border-b border-slate-100 relative overflow-hidden">
      {/* Decorative background visual elements */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-emerald-50/40 rounded-full blur-3xl -translate-y-1/2 -z-10" />
      <div className="absolute bottom-10 right-0 w-72 h-72 bg-slate-50/45 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header section with badge */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-black uppercase tracking-widest border border-slate-200 mb-3">
            <Award size={12} className="text-amber-500 animate-bounce" />
            <span>Kepuasan Mitra & Pembeli</span>
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Testimoni Konsumen & Dampak Riil
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-2">
            Mendengar langsung kisah kepuasan konsumen, mitra usaha, dan masyarakat pesisir Aceh Barat yang terbantu oleh hilirisasi produk inovasi mahasiswa UTU.
          </p>

          {/* CMS Admin Controls */}
          {isEditable && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={handleAddTestimonial}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-full uppercase tracking-wider shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <Plus size={14} />
                <span>Tambah Testimoni Baru</span>
              </button>
            </div>
          )}
        </div>

        {/* Testimonials Grid Layout */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <AnimatePresence mode="popLayout">
            {testimonials.map((testi, idx) => (
              <motion.div
                key={testi.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-slate-50/60 rounded-3xl p-6 border border-slate-150/80 shadow-xs relative flex flex-col justify-between hover:bg-slate-50 hover:shadow-sm hover:border-slate-200 group/card transition-all text-left"
              >
                {/* Delete button (CMS mode) */}
                {isEditable && (
                  <button
                    onClick={() => handleDeleteTestimonial(testi.id)}
                    className="absolute top-4 right-4 p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-full transition-colors cursor-pointer z-10"
                    title="Hapus Testimoni"
                  >
                    <Trash2 size={13} />
                  </button>
                )}

                {/* Quote Icon */}
                <div className="absolute top-6 right-6 text-slate-200/50 group-hover/card:text-emerald-100/40 transition-colors pointer-events-none">
                  <Quote size={40} className="stroke-[3]" />
                </div>

                <div className="space-y-4">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i < testi.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                      />
                    ))}
                  </div>

                  {/* Testimonial body text */}
                  <div className="text-slate-700 text-xs sm:text-sm leading-relaxed italic font-medium">
                    {isEditable ? (
                      <EditableText
                        value={testi.text}
                        onSave={(val) => handleUpdateField(testi.id, "text", val)}
                        type="textarea"
                        isEditable={isEditable}
                        label="Ulasan Konsumen"
                        className="w-full text-slate-700 italic"
                      />
                    ) : (
                      <span>"{testi.text}"</span>
                    )}
                  </div>
                </div>

                {/* Consumer profile info block */}
                <div className="pt-5 border-t border-slate-150 mt-5 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-slate-200/80 shadow-xs flex-shrink-0">
                    <img
                      src={testi.avatarUrl}
                      alt={testi.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-slate-900 text-xs sm:text-sm tracking-tight leading-tight">
                      {isEditable ? (
                        <EditableText
                          value={testi.name}
                          onSave={(val) => handleUpdateField(testi.id, "name", val)}
                          isEditable={isEditable}
                          label="Nama Konsumen"
                          className="font-extrabold text-slate-900"
                        />
                      ) : (
                        testi.name
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      {isEditable ? (
                        <EditableText
                          value={testi.role}
                          onSave={(val) => handleUpdateField(testi.id, "role", val)}
                          isEditable={isEditable}
                          label="Pekerjaan / Jabatan"
                          className="text-[10px] text-slate-400 font-bold uppercase"
                        />
                      ) : (
                        testi.role
                      )}
                    </div>

                    {/* Associated Innovation Tag */}
                    {(() => {
                      const matched = products.find((p) => {
                        const pName = p.name.toLowerCase();
                        const tProd = testi.product.toLowerCase();
                        
                        if (pName.includes("pala") && tProd.includes("pala")) return true;
                        if ((pName.includes("chito") || pName.includes("krupuk")) && (tProd.includes("chito") || tProd.includes("krupuk") || tProd.includes("rumput laut"))) return true;
                        if (pName.includes("alga") && tProd.includes("alga")) return true;
                        if (pName.includes("rhizo") && tProd.includes("rhizo")) return true;
                        if (pName.includes("feed") && tProd.includes("feed")) return true;
                        
                        return pName.includes(tProd) || tProd.includes(pName);
                      });

                      if (isEditable) {
                        return (
                          <div className="mt-2 inline-flex items-center gap-1 bg-white border border-slate-150 px-2 py-0.5 rounded-md text-[9px] text-slate-500 font-black">
                            <Sparkles size={8} className="text-emerald-500" />
                            <span>Produk: </span>
                            <EditableText
                              value={testi.product}
                              onSave={(val) => handleUpdateField(testi.id, "product", val)}
                              isEditable={isEditable}
                              label="Produk Yang Dibeli"
                              className="font-bold text-slate-700 text-[9px]"
                            />
                          </div>
                        );
                      }

                      if (matched) {
                        return (
                          <button
                            type="button"
                            onClick={() => onSelectProduct && onSelectProduct(matched)}
                            className="mt-2 inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-300 border border-emerald-100 px-2 py-0.5 rounded-md text-[9px] text-emerald-800 font-black transition-all cursor-pointer shadow-xs active:scale-95 text-left"
                            title={`Klik untuk lihat detail ${matched.name}`}
                          >
                            <Sparkles size={8} className="text-emerald-500 animate-pulse" />
                            <span>Produk: </span>
                            <span className="font-bold underline text-emerald-950">{testi.product}</span>
                            <span className="text-[7px] bg-emerald-600 text-white px-1 rounded font-extrabold ml-1 uppercase">Buka</span>
                          </button>
                        );
                      }

                      return (
                        <div className="mt-2 inline-flex items-center gap-1 bg-white border border-slate-150 px-2 py-0.5 rounded-md text-[9px] text-slate-500 font-black">
                          <Sparkles size={8} className="text-emerald-500" />
                          <span>Produk: </span>
                          <span className="font-bold text-slate-700">{testi.product}</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
