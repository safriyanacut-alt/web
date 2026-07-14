import React, { useState, useEffect, useRef } from "react";
import { Heart, Globe, Users, TrendingUp, Award, BookOpen, Upload, Sprout, Anchor, Cpu, HeartHandshake, Layers, ShoppingBag } from "lucide-react";
import EditableText from "./EditableText";
import { compressAndResizeImage } from "../utils/image";

interface Metric {
  id: string;
  value: string;
  label: string;
  subtext: string;
}

interface ValueHighlight {
  id: string;
  title: string;
  desc: string;
  iconName: "ecology" | "economy" | "education";
}

interface Builder {
  id: string;
  name: string;
  role: string;
  major: string;
  impact: string;
  avatarUrl: string;
}

interface ImpactProps {
  isEditable: boolean;
  metrics: Metric[];
  onUpdateMetrics: (newMetrics: Metric[]) => void;
  highlights: ValueHighlight[];
  onUpdateHighlights: (newHighlights: ValueHighlight[]) => void;
  builders: Builder[];
  onUpdateBuilders: (newBuilders: Builder[]) => void;
}

export default function Impact({
  isEditable,
  metrics,
  onUpdateMetrics,
  highlights,
  onUpdateHighlights,
  builders,
  onUpdateBuilders
}: ImpactProps) {
  const [uploadingBuilderId, setUploadingBuilderId] = useState<string | null>(null);
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const [sdgGoals, setSdgGoals] = useState<any[]>(() => {
    const saved = localStorage.getItem("seagrow_sdgs_v2_list");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: "sdg-8",
        number: 8,
        title: "SDG 8 – Pekerjaan Layak & Pertumbuhan Ekonomi",
        desc: "SeaGrow membantu mahasiswa mengembangkan wirausaha secara digital melalui promosi, branding, dan validasi pasar berkelanjutan demi membuka peluang kerja mandiri yang layak.",
        colorClass: "from-amber-600 to-rose-700",
        badgeBg: "bg-amber-50 border-amber-100",
        badgeTextColor: "text-amber-700",
        iconName: "growth"
      },
      {
        id: "sdg-9",
        number: 9,
        title: "SDG 9 – Industri, Inovasi, & Infrastruktur",
        desc: "SeaGrow menghadirkan katalog interaktif, seller dashboard, integrasi QRIS, badge prestasi, dan rekam jejak asal-usul produk sebagai infrastruktur inovasi pemasaran digital agro-marine.",
        colorClass: "from-blue-600 to-indigo-500",
        badgeBg: "bg-blue-50 border-blue-100",
        badgeTextColor: "text-blue-700",
        iconName: "innovation"
      },
      {
        id: "sdg-12",
        number: 12,
        title: "SDG 12 – Konsumsi & Produksi yang Bertanggung Jawab",
        desc: "Memasarkan produk agro-marine yang ramah lingkungan dan sirkular. Transparansi rekam jejak asal-usul produk mendidik konsumen agar lebih bijak, sehat, dan lestari.",
        colorClass: "from-emerald-600 to-green-500",
        badgeBg: "bg-emerald-50 border-emerald-100",
        badgeTextColor: "text-emerald-700",
        iconName: "production"
      },
      {
        id: "sdg-4",
        number: 4,
        title: "SDG 4 – Pendidikan Berkualitas",
        desc: "Media pembelajaran interaktif kewirausahaan digital terapan untuk implementasi PKM dan P2MW UTU dalam penguasaan branding, manajemen finansial, serta pemasaran riil.",
        colorClass: "from-rose-600 to-red-550",
        badgeBg: "bg-rose-50 border-rose-100",
        badgeTextColor: "text-rose-700",
        iconName: "education"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("seagrow_sdgs_v2_list", JSON.stringify(sdgGoals));
  }, [sdgGoals]);

  const handleUpdateSdg = (id: string, key: "title" | "desc", val: string) => {
    const updated = sdgGoals.map((g) => {
      if (g.id === id) {
        return { ...g, [key]: val };
      }
      return g;
    });
    setSdgGoals(updated);
  };

  const handleUpdateMetric = (id: string, key: "value" | "label" | "subtext", val: string) => {
    const updated = metrics.map((m) => {
      if (m.id === id) {
        return { ...m, [key]: val };
      }
      return m;
    });
    onUpdateMetrics(updated);
  };

  const handleUpdateHighlight = (id: string, key: "title" | "desc", val: string) => {
    const updated = highlights.map((h) => {
      if (h.id === id) {
        return { ...h, [key]: val };
      }
      return h;
    });
    onUpdateHighlights(updated);
  };

  const handleUpdateBuilder = (id: string, key: keyof Builder, val: string) => {
    const updated = builders.map((b) => {
      if (b.id === id) {
        return { ...b, [key]: val };
      }
      return b;
    });
    onUpdateBuilders(updated);
  };

  const handleUploadBuilderAvatar = async (id: string, file: File) => {
    try {
      setUploadingBuilderId(id);
      const base64Img = await compressAndResizeImage(file, 300, 300, 0.7);
      handleUpdateBuilder(id, "avatarUrl", base64Img);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal memproses gambar avatar.");
    } finally {
      setUploadingBuilderId(null);
    }
  };

  return (
    <div className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-emerald-600 font-black text-xs uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100/30">
            Dampak Nyata & Keberlanjutan
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
            Bagaimana SeaGrow Memberi Manfaat Nyata?
          </h2>
          <p className="text-slate-500 mt-2 text-base font-medium leading-relaxed font-sans">
            SeaGrow bukan sekadar marketplace transaksi biasa, melainkan inkubator pemberdayaan sosial, ekonomi pesisir, dan kelestarian alam berkelanjutan di Universitas Teuku Umar.
          </p>
        </div>

        {/* Dynamic Metric Counter Cards (Editable) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {metrics.map((m) => (
            <div
              key={m.id}
              className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center space-y-2 hover:bg-white hover:shadow-md transition-all duration-300"
            >
              <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent font-poppins">
                <EditableText
                  value={m.value}
                  onSave={(val) => handleUpdateMetric(m.id, "value", val)}
                  isEditable={isEditable}
                  label="Nilai Angka"
                />
              </div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-tight">
                <EditableText
                  value={m.label}
                  onSave={(val) => handleUpdateMetric(m.id, "label", val)}
                  isEditable={isEditable}
                  label="Label Utama"
                />
              </h4>
              <div className="text-[10px] sm:text-xs text-slate-500 font-medium">
                <EditableText
                  value={m.subtext}
                  onSave={(val) => handleUpdateMetric(m.id, "subtext", val)}
                  isEditable={isEditable}
                  label="Penjelasan Pendek"
                />
              </div>
            </div>
          ))}
        </div>

        {/* 3 Pillars / Highlights (Editable) */}
        <div className="grid md:grid-cols-3 gap-8">
          {highlights.map((h, index) => {
            return (
              <div
                key={h.id}
                className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 hover:shadow-md transition-all flex flex-col justify-between h-full space-y-4"
              >
                <div>
                  {/* Icon Indicator */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white mb-6 shadow-sm ${
                    index === 0
                      ? "bg-gradient-to-tr from-emerald-600 to-cyan-600"
                      : index === 1
                      ? "bg-gradient-to-tr from-cyan-600 to-blue-600"
                      : "bg-gradient-to-tr from-emerald-500 to-amber-500"
                  }`}>
                    {index === 0 && <Globe size={22} />}
                    {index === 1 && <Users size={22} />}
                    {index === 2 && <Award size={22} />}
                  </div>

                  {/* Highlight Title */}
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight mb-3">
                    <EditableText
                      value={h.title}
                      onSave={(val) => handleUpdateHighlight(h.id, "title", val)}
                      isEditable={isEditable}
                      label="Judul Pilar"
                    />
                  </h3>

                  {/* Description */}
                  <div className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
                    <EditableText
                      value={h.desc}
                      onSave={(val) => handleUpdateHighlight(h.id, "desc", val)}
                      type="textarea"
                      isEditable={isEditable}
                      label="Deskripsi Pilar"
                    />
                  </div>
                </div>

                {/* Footer statement */}
                <div className="text-[10px] font-black tracking-widest text-emerald-600 uppercase pt-4 border-t border-slate-100">
                  {index === 0 && "🌊 Komitmen Hijau & Biru"}
                  {index === 1 && "🤝 Solidaritas Lokal Meulaboh"}
                  {index === 2 && "🏆 Inkubasi Mandiri UTU"}
                </div>

              </div>
            );
          })}
        </div>

        {/* SDGs Section Header */}
        <div className="text-center max-w-3xl mx-auto mt-24 mb-16 space-y-3">
          <span className="text-emerald-600 font-black text-xs uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100/30">
            Aksi Tujuan Pembangunan Berkelanjutan (SDGs)
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
            SeaGrow Mendukung 4 Pilar SDGs Utama
          </h2>
          <p className="text-slate-500 mt-2 text-sm sm:text-base font-medium leading-relaxed font-sans">
            Sebagai inisiatif inovasi di Universitas Teuku Umar, kami berkomitmen menyelaraskan seluruh aktivitas riset, inkubasi bisnis, dan marketplace dengan Agenda Pembangunan Berkelanjutan PBB 2030.
          </p>
        </div>

        {/* 4 SDGs Grid Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sdgGoals.map((sdg) => {
            return (
              <div
                key={sdg.id}
                className="group bg-slate-50/50 hover:bg-white rounded-3xl border border-slate-100 hover:border-emerald-200 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Goal Badge/Icon row */}
                  <div className="flex items-center justify-between">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${sdg.badgeBg} ${sdg.badgeTextColor}`}>
                      <span>GOAL {sdg.number}</span>
                    </div>
                    
                    {/* Beautiful gradient icon background */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm bg-gradient-to-tr ${sdg.colorClass}`}>
                      {sdg.iconName === "education" && <BookOpen size={18} />}
                      {sdg.iconName === "growth" && <TrendingUp size={18} />}
                      {sdg.iconName === "innovation" && <Cpu size={18} />}
                      {sdg.iconName === "production" && <ShoppingBag size={18} />}
                      {sdg.iconName === "water" && <Anchor size={18} />}
                      {sdg.iconName === "land" && <Sprout size={18} />}
                    </div>
                  </div>

                  {/* Goal Title */}
                  <h3 className="font-extrabold text-slate-900 text-base tracking-tight leading-snug">
                    <EditableText
                      value={sdg.title}
                      onSave={(val) => handleUpdateSdg(sdg.id, "title", val)}
                      isEditable={isEditable}
                      label="Judul SDGs"
                    />
                  </h3>

                  {/* Description */}
                  <div className="text-xs text-slate-500 leading-relaxed font-semibold">
                    <EditableText
                      value={sdg.desc}
                      onSave={(val) => handleUpdateSdg(sdg.id, "desc", val)}
                      type="textarea"
                      isEditable={isEditable}
                      label="Deskripsi SDGs"
                    />
                  </div>
                </div>

                {/* Bottom decorative bar indicating the SDG color */}
                <div className="pt-2">
                  <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${sdg.colorClass}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Separator */}
        <div className="my-20 border-t border-slate-100 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-white px-4 text-slate-350 text-[10px] font-black tracking-widest uppercase">
              Inovator Universitas Teuku Umar
            </span>
          </div>
        </div>

        {/* Builders Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-cyan-600 font-black text-xs uppercase tracking-widest bg-cyan-50 px-3 py-1.5 rounded-xl border border-cyan-100/30">
            Tim Pelopor & Kreator
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Dampak Tim Pengembang di Sektor Agro-Marine
          </h2>
          <p className="text-slate-500 text-sm sm:text-base font-medium leading-relaxed">
            Temui lima mahasiswa Universitas Teuku Umar pelopor platform SeaGrow. Masing-masing mengintegrasikan kompetensi keilmuan akademis dalam menciptakan solusi nyata bagi sektor kemaritiman dan pertanian pesisir Barat Aceh.
          </p>
        </div>

        {/* Builders Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {builders.map((b, index) => {
            // Dynamic icons based on their specializations
            const icons = [
              <Cpu size={18} className="text-cyan-600" />,
              <Anchor size={18} className="text-blue-600" />,
              <Sprout size={18} className="text-emerald-600" />,
              <HeartHandshake size={18} className="text-amber-600" />,
              <Award size={18} className="text-purple-600" />
            ];

            return (
              <div
                key={b.id}
                className="group relative bg-slate-50/50 hover:bg-white rounded-3xl border border-slate-100 hover:border-emerald-200 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-5">
                  
                  {/* Photo & Upload CMS Container */}
                  <div className="relative w-20 h-20 mx-auto">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 border-slate-200 group-hover:border-emerald-500 transition-colors">
                      <img
                        src={b.avatarUrl}
                        alt={b.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {isEditable && (
                      <div className="absolute inset-0 bg-slate-900/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <input
                          type="file"
                          accept="image/*"
                          id={`avatar-upload-${b.id}`}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleUploadBuilderAvatar(b.id, file);
                          }}
                        />
                        <label
                          htmlFor={`avatar-upload-${b.id}`}
                          className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg cursor-pointer transition-all active:scale-95"
                          title="Unggah Foto Baru"
                        >
                          <Upload size={14} className={uploadingBuilderId === b.id ? "animate-bounce" : ""} />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Name & Role Identity */}
                  <div className="text-center space-y-1.5">
                    {/* Role Tag */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 shadow-3xs">
                      {icons[index % icons.length]}
                      <span>
                        <EditableText
                          value={b.role}
                          onSave={(val) => handleUpdateBuilder(b.id, "role", val)}
                          isEditable={isEditable}
                          label="Peran / Spesialisasi"
                        />
                      </span>
                    </div>

                    {/* Developer Name */}
                    <h4 className="font-extrabold text-slate-900 text-base tracking-tight leading-tight pt-1.5">
                      <EditableText
                        value={b.name}
                        onSave={(val) => handleUpdateBuilder(b.id, "name", val)}
                        isEditable={isEditable}
                        label="Nama Lengkap"
                      />
                    </h4>

                    {/* Major & Campus */}
                    <div className="text-[10px] font-black text-emerald-650 uppercase tracking-widest">
                      <EditableText
                        value={b.major}
                        onSave={(val) => handleUpdateBuilder(b.id, "major", val)}
                        isEditable={isEditable}
                        label="Jurusan & Fakultas"
                      />
                    </div>
                  </div>

                  {/* Divider line */}
                  <div className="border-t border-dashed border-slate-200" />

                  {/* Agro & Marine Impact Contribution Narrative */}
                  <div className="space-y-1 bg-white/40 group-hover:bg-emerald-50/10 p-3 rounded-2xl border border-transparent group-hover:border-emerald-50 transition-colors">
                    <span className="text-[9px] font-bold tracking-widest text-emerald-600 uppercase block mb-1">
                      🌱 Kontribusi Dampak Agro-Marine:
                    </span>
                    <div className="text-xs text-slate-500 italic leading-relaxed font-semibold">
                      "
                      <EditableText
                        value={b.impact}
                        onSave={(val) => handleUpdateBuilder(b.id, "impact", val)}
                        type="textarea"
                        isEditable={isEditable}
                        label="Kontribusi Dampak Agro-Marine"
                      />
                      "
                    </div>
                  </div>

                </div>

                {/* Micro branding stamp bottom of card */}
                <div className="text-[8px] font-black tracking-widest text-slate-400 uppercase text-center pt-5">
                  UTU LEAD INNOVATOR • 2026
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
