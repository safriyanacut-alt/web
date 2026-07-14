import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  ArrowRight, 
  RotateCcw, 
  Check, 
  Heart, 
  Sprout, 
  Droplet, 
  User, 
  Leaf, 
  Target, 
  ShoppingBag,
  Award
} from "lucide-react";
import { Product } from "../types";

interface ProductFinderProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

interface Question {
  id: number;
  text: string;
  sub: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  options: {
    value: string;
    label: string;
    description: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[];
}

export default function ProductFinder({ products, onSelectProduct }: ProductFinderProps) {
  const [step, setStep] = useState<number>(0); // 0 = Intro, 1 = Q1, 2 = Q2, 3 = Q3, 4 = Result
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const questions: Question[] = [
    {
      id: 1,
      text: "Fokus atau kategori produk apa yang paling Anda cari?",
      sub: "Pilih sektor agro-marine yang sesuai dengan ketertarikan atau kebutuhan Anda.",
      icon: Target,
      options: [
        {
          value: "pangan",
          label: "Olahan Pangan & Teh Kesehatan",
          description: "Makanan fungsional & minuman herbal kaya antioksidan.",
          icon: Leaf
        },
        {
          value: "agro",
          label: "Teknologi Organik & Pertanian",
          description: "Pupuk cair alami pelindung tanah & pakan ikan berkualitas.",
          icon: Sprout
        },
        {
          value: "atsiri",
          label: "Minyak Esensial & Aromaterapi",
          description: "Minyak pala murni hasil penyulingan cold-press pesisir Aceh.",
          icon: Droplet
        }
      ]
    },
    {
      id: 2,
      text: "Siapa Anda atau apa tujuan utama penggunaan produk ini?",
      sub: "Membantu kami menyesuaikan skala kemasan dan rekomendasi kecocokan fungsional.",
      icon: User,
      options: [
        {
          value: "personal",
          label: "Konsumen Mandiri / Ritel",
          description: "Untuk konsumsi pribadi, kesehatan keluarga, atau hobi bercocok tanam.",
          icon: Heart
        },
        {
          value: "business",
          label: "Petani, Mitra Usaha, atau Reseller",
          description: "Untuk meningkatkan produktivitas lahan tambak, pertanian, atau niaga komersial.",
          icon: ShoppingBag
        }
      ]
    },
    {
      id: 3,
      text: "Apa prioritas utama Anda dalam memilih inovasi mahasiswa?",
      sub: "Aspek nilai tambah yang paling berharga bagi keputusan pemilihan Anda.",
      icon: Award,
      options: [
        {
          value: "kesehatan",
          label: "Kandungan Nutrisi & Bebas Bahan Kimia",
          description: "Mengutamakan khasiat organik murni tanpa bahan pengawet sintetis.",
          icon: Heart
        },
        {
          value: "lingkungan",
          label: "Dampak Sosial & Kelestarian Pesisir",
          description: "Mendukung kelestarian alam pesisir dan pemberdayaan petani lokal.",
          icon: Leaf
        },
        {
          value: "produktivitas",
          label: "Efisiensi Biaya & Produktivitas Maksimal",
          description: "Solusi hemat biaya operasional tambak atau mempercepat hasil panen.",
          icon: Sprout
        }
      ]
    }
  ];

  const handleSelectOption = (value: string) => {
    setAnswers({ ...answers, [step]: value });
    setTimeout(() => {
      setStep(step + 1);
    }, 250);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleRestart = () => {
    setAnswers({});
    setStep(1);
  };

  // Dynamic Matching Algorithm
  const getMatches = () => {
    const q1 = answers[1]; // pangan, agro, atsiri
    const q2 = answers[2]; // personal, business
    const q3 = answers[3]; // kesehatan, lingkungan, produktivitas

    return products.map(product => {
      let score = 50; // base score

      // Q1 Matching: Category Focus
      if (q1 === "pangan") {
        if (product.category.toLowerCase().includes("makan") || product.id === "prod-2" || product.id === "prod-4") {
          score += 30;
        }
      } else if (q1 === "agro") {
        if (product.category.toLowerCase().includes("tekno") || product.id === "prod-3" || product.id === "prod-5") {
          score += 30;
        }
      } else if (q1 === "atsiri") {
        if (product.category.toLowerCase().includes("agro") && !product.category.toLowerCase().includes("makan") && product.id === "prod-1") {
          score += 30;
        }
      }

      // Q2 Matching: Consumer/User Type
      if (q2 === "personal") {
        // Ready stock & easy items are great for personal
        if (product.status === "Ready Stock") score += 10;
        if (product.id === "prod-1" || product.id === "prod-2" || product.id === "prod-4") score += 5;
      } else if (q2 === "business") {
        // Pre-orders or tech/feed items are great for business
        if (product.id === "prod-3" || product.id === "prod-5") score += 12;
      }

      // Q3 Matching: Priority Values
      if (q3 === "kesehatan") {
        if (product.id === "prod-1" || product.id === "prod-4" || product.id === "prod-2") score += 10;
      } else if (q3 === "lingkungan") {
        if (product.id === "prod-4" || product.id === "prod-3") score += 10;
      } else if (q3 === "produktivitas") {
        if (product.id === "prod-3" || product.id === "prod-5") score += 10;
      }

      // Limit score to max 98% for realistic premium feel
      const finalScore = Math.min(score, 98);

      // Generate customized reason
      let reason = "Sangat cocok dengan kriteria prioritas inovasi agro-marine Anda.";
      if (product.id === "prod-1") {
        reason = "Atsiri cold-press premium ini memberikan terapi kesehatan alami dan mendukung nilai tambah petani pala Meulaboh.";
      } else if (product.id === "prod-2") {
        reason = "Krupuk kitosan rumput laut sehat bebas MSG yang memanfaatkan limbah kulit udang lokal secara sirkular.";
      } else if (product.id === "prod-3") {
        reason = "Pupuk organik dari ekstrak alga cokelat sargassum yang melimpah, sangat ideal untuk kesuburan alami tanpa bahan kimia.";
      } else if (product.id === "prod-4") {
        reason = "Teh celup daun mangrove yang dipanen secara lestari, di mana sebagian hasil penjualan dialokasikan untuk penanaman kembali.";
      } else if (product.id === "prod-5") {
        reason = "Pakan alternatif kaya nutrisi dari maggot & limbah ikan pesisir untuk memangkas biaya operasional budidaya Anda.";
      }

      return {
        product,
        score: finalScore,
        reason
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3); // show top 3 matches
  };

  const currentQuestion = questions.find(q => q.id === step);

  return (
    <div className="py-12 bg-gradient-to-b from-slate-50 to-slate-100 border-t border-slate-200/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header section */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-200/50">
            <Sparkles size={11} className="text-emerald-600 animate-pulse" />
            Asisten Penyesuai Arah Produk Inovasi
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2.5">
            Cari Produk Berdasarkan Kebutuhan Anda
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-2 max-w-2xl mx-auto leading-relaxed">
            Jawab beberapa pertanyaan singkat untuk menentukan arah produk inovasi mahasiswa Universitas Teuku Umar yang paling cocok untuk kebutuhan personal atau usaha Anda.
          </p>
        </div>

        {/* Main interactive card container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden relative min-h-[420px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            
            {/* STEP 0: Welcome / Intro */}
            {step === 0 && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="p-6 sm:p-10 text-center flex-1 flex flex-col justify-center items-center space-y-6"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-inner">
                  <Sparkles size={28} className="animate-pulse" />
                </div>
                <div className="space-y-2 max-w-lg">
                  <h4 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Mulai Pencarian Terarah Anda
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Kami memfasilitasi hilirisasi karya riset mahasiswa mulai dari olahan pangan fungsional sehat, teknologi pertanian pesisir, hingga aromaterapi murni. Cari tahu arah kecocokan Anda dalam 3 langkah mudah.
                  </p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider py-3.5 px-8 rounded-2xl shadow-sm cursor-pointer inline-flex items-center gap-2 transition-all duration-200 hover:translate-x-0.5 active:scale-98"
                >
                  <span>Mulai Cari Produk</span>
                  <ArrowRight size={13} />
                </button>
              </motion.div>
            )}

            {/* STEPS 1-3: The Questions */}
            {step >= 1 && step <= 3 && currentQuestion && (
              <motion.div
                key={`step-${step}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="p-6 sm:p-8 flex-1 flex flex-col justify-between"
              >
                {/* Question Header */}
                <div className="space-y-4">
                  {/* Step counter */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                      Langkah {step} dari 3
                    </span>
                    <div className="flex gap-1">
                      {[1, 2, 3].map((s) => (
                        <div
                          key={s}
                          className={`w-5 h-1.5 rounded-full transition-all duration-300 ${
                            s === step ? "bg-emerald-600 w-8" : s < step ? "bg-emerald-200" : "bg-slate-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Question text */}
                  <div className="space-y-1.5 text-left">
                    <h4 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-start gap-2.5 leading-tight">
                      <span className="p-1 rounded-lg bg-slate-50 border border-slate-100 text-emerald-600 shrink-0 mt-0.5">
                        <currentQuestion.icon size={16} />
                      </span>
                      <span>{currentQuestion.text}</span>
                    </h4>
                    <p className="text-xs text-slate-400 pl-9">{currentQuestion.sub}</p>
                  </div>
                </div>

                {/* Question Options */}
                <div className="grid gap-3.5 mt-8 max-w-2xl mx-auto w-full text-left">
                  {currentQuestion.options.map((opt, index) => {
                    const OptIcon = opt.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectOption(opt.value)}
                        className="group w-full bg-slate-50/50 hover:bg-emerald-50/20 hover:border-emerald-500/30 border border-slate-200/70 rounded-2xl p-4 transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 group-hover:text-emerald-600 group-hover:border-emerald-200 shadow-2xs shrink-0 transition-all">
                            <OptIcon size={18} />
                          </div>
                          <div>
                            <span className="block text-xs sm:text-sm font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors">
                              {opt.label}
                            </span>
                            <span className="block text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5">
                              {opt.description}
                            </span>
                          </div>
                        </div>
                        <div className="w-6 h-6 rounded-full border border-slate-200 group-hover:border-emerald-300 group-hover:bg-emerald-500 flex items-center justify-center text-transparent group-hover:text-white transition-all shrink-0">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center border-t border-slate-100 pt-6 mt-8">
                  <button
                    onClick={handleBack}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Kembali
                  </button>
                  <button
                    onClick={handleRestart}
                    className="text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors inline-flex items-center gap-1"
                  >
                    <RotateCcw size={12} />
                    Mulai Ulang
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: Results */}
            {step === 4 && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="p-6 sm:p-8 flex-1 flex flex-col justify-between"
              >
                <div>
                  {/* Result Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                    <div className="text-left">
                      <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600">
                        Hasil Analisis Kebutuhan
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                        Inovasi Terkait Rekomendasi Anda
                      </h4>
                    </div>
                    <button
                      onClick={handleRestart}
                      className="text-xs font-black text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 uppercase bg-emerald-50 hover:bg-emerald-100/80 px-3.5 py-2 rounded-xl transition-all border border-emerald-100 cursor-pointer"
                    >
                      <RotateCcw size={12} />
                      Cari Ulang
                    </button>
                  </div>

                  {/* Recommendation list */}
                  <div className="space-y-4 text-left">
                    {getMatches().map(({ product, score, reason }, idx) => (
                      <div
                        key={product.id}
                        className={`border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between transition-all duration-200 ${
                          idx === 0
                            ? "bg-emerald-50/35 border-emerald-200/80 shadow-2xs"
                            : "bg-white border-slate-150"
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          {/* Image */}
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-150">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Text Info */}
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {idx === 0 && (
                                <span className="text-[8px] bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                                  Kecocokan Utama
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                {product.category}
                              </span>
                            </div>
                            <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                              {product.name}
                            </h5>
                            <p className="text-[10px] sm:text-xs text-slate-500 leading-relaxed">
                              {reason}
                            </p>
                          </div>
                        </div>

                        {/* Match Score & Action */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 gap-3">
                          <div className="text-left sm:text-right">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                              Match Score
                            </span>
                            <span className={`text-sm font-black tracking-tight ${idx === 0 ? "text-emerald-700" : "text-slate-700"}`}>
                              {score}%
                            </span>
                          </div>
                          
                          <button
                            onClick={() => onSelectProduct(product)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                          >
                            <span>Buka Detail ➔</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-center text-[11px] text-slate-500 font-medium leading-relaxed mt-6">
                  ✨ Semua produk merupakan karya terdaftar binaan inkubator bisnis UTU Meulaboh. Butuh kustomisasi riset atau kerjasama agro-marine berskala industri? Buka tab <strong className="text-slate-700 font-extrabold">"Daftar & Kemitraan"</strong> untuk langsung mengajukan proposal kemitraan bersama Universitas Teuku Umar.
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
