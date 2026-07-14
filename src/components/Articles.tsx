import React, { useState, useEffect } from "react";
import { FileText, Calendar, User, ArrowRight, BookOpen, Plus, Trash2, Edit3, X, Upload } from "lucide-react";
import { Article } from "../types";
import EditableText from "./EditableText";
import { compressAndResizeImage } from "../utils/image";

interface ArticlesProps {
  articles: Article[];
  onAddArticle: (art: Article) => void;
  onUpdateArticle: (art: Article) => void;
  onDeleteArticle: (id: string) => void;
  isEditable: boolean;
  selectedArticleId?: string | null;
  onClearSelectedArticleId?: () => void;
}

export default function Articles({
  articles,
  onAddArticle,
  onUpdateArticle,
  onDeleteArticle,
  isEditable,
  selectedArticleId,
  onClearSelectedArticleId
}: ArticlesProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeReaderArticle, setActiveReaderArticle] = useState<Article | null>(null);
  const [confirmingArticleId, setConfirmingArticleId] = useState<string | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);

  // States for custom New Article Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<"Agro-Marine" | "Kewirausahaan" | "Cerita Komunitas">("Agro-Marine");
  const [newAuthor, setNewAuthor] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600");
  const [newReadTime, setNewReadTime] = useState("Tidak Terbatas");

  const imagePresets = [
    { name: "Mangrove", url: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600" },
    { name: "Pantai", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600" },
    { name: "Pertanian", url: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600" },
    { name: "Sains / Lab", url: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=600" },
    { name: "Teh Herbal", url: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600" }
  ];

  // Sync with selectedArticleId prop from global search
  useEffect(() => {
    if (selectedArticleId) {
      const art = articles.find((a) => a.id === selectedArticleId);
      if (art) {
        setActiveReaderArticle(art);
        // Also ensure categories filter doesn't hide it
        if (selectedCategory !== "Semua" && art.category !== selectedCategory) {
          setSelectedCategory("Semua");
        }
      }
    }
  }, [selectedArticleId, articles]);

  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isForNewArticle: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file terlalu besar! Silakan gunakan gambar di bawah 10 MB agar pemrosesan gambar berjalan lancar.");
        e.target.value = "";
        return;
      }
      try {
        // Kompres dan ubah ukuran gambar ke max 1000px agar pas di Firestore dan termuat sangat cepat!
        const compressedBase64 = await compressAndResizeImage(file, 1000, 750, 0.75);
        if (isForNewArticle) {
          setNewImageUrl(compressedBase64);
        } else if (activeReaderArticle) {
          handleUpdateReaderArticle({ ...activeReaderArticle, imageUrl: compressedBase64 });
        }
      } catch (err) {
        console.error("Gagal memproses gambar:", err);
        alert("Gagal memproses gambar. Silakan gunakan format file gambar lain.");
      } finally {
        e.target.value = ""; // Bersihkan nilai input agar file yang sama bisa diunggah ulang jika diinginkan
      }
    }
  };

  const handleCloseReader = () => {
    setActiveReaderArticle(null);
    setShowImagePicker(false);
    onClearSelectedArticleId?.();
  };

  const categories = ["Semua", "Agro-Marine", "Kewirausahaan", "Cerita Komunitas"];

  const filteredArticles = articles.filter((art) => {
    return selectedCategory === "Semua" || art.category === selectedCategory;
  });

  const handleSubmitNewArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newArt: Article = {
      id: "art-" + Math.floor(Math.random() * 100000),
      title: newTitle.trim(),
      excerpt: newExcerpt.trim() || "Ringkasan tulisan singkat edukatif baru.",
      content: newContent.trim() || "Isi lengkap tulisan edukatif baru.",
      category: newCategory,
      date: new Date().toISOString().split("T")[0],
      author: newAuthor.trim() || "Penulis Mahasiswa UTU",
      imageUrl: newImageUrl || "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600",
      readTime: "Tidak Terbatas"
    };

    onAddArticle(newArt);
    setIsAddModalOpen(false);

    // Reset Form Fields
    setNewTitle("");
    setNewAuthor("");
    setNewExcerpt("");
    setNewContent("");
    setNewImageUrl("https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600");
    setNewReadTime("Tidak Terbatas");

    // Open immediately in reader/editor
    setActiveReaderArticle(newArt);
  };

  const handleUpdateReaderArticle = (updated: Article) => {
    onUpdateArticle(updated);
    setActiveReaderArticle(updated);
  };

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Edu-Pustaka & Kabar Komunitas SeaGrow
          </h2>
          <p className="text-slate-500 mt-2 text-base font-medium">
            Temukan wawasan terbaru seputar potensi agro-marine, tips wirausaha digital mahasiswa, serta kisah inspiratif dari bumi Teuku Umar Meulaboh.
          </p>
        </div>

        {/* Categories Tabs & Add article button */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Plus size={14} /> Buat Artikel Baru
          </button>
        </div>

        {/* Articles Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticles.map((art) => (
            <div
              key={art.id}
              onClick={() => setActiveReaderArticle(art)}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 flex flex-col h-full hover:shadow-md transition-all cursor-pointer relative"
            >
              {/* Media Image */}
              <div className="relative aspect-video overflow-hidden bg-slate-100">
                <img
                  src={art.imageUrl}
                  alt={art.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 z-10 text-[9px] font-black uppercase tracking-widest text-emerald-850 bg-emerald-100/95 px-3 py-1 rounded-full border border-emerald-200">
                  {art.category}
                </span>

                {/* CMS controls */}
                {isEditable && (
                  <div
                    className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setActiveReaderArticle(art)}
                      className="p-3 bg-white hover:bg-emerald-50 text-emerald-700 rounded-full shadow-lg transition-transform hover:scale-110"
                      title="Edit Artikel"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirmingArticleId === art.id) {
                          onDeleteArticle(art.id);
                          setConfirmingArticleId(null);
                        } else {
                          setConfirmingArticleId(art.id);
                        }
                      }}
                      onMouseLeave={() => setConfirmingArticleId(null)}
                      className={`p-3 rounded-full shadow-lg transition-all transform hover:scale-110 text-xs font-black ${
                        confirmingArticleId === art.id
                          ? "bg-rose-600 text-white animate-pulse scale-105"
                          : "bg-white hover:bg-rose-50 text-rose-600"
                      }`}
                      title={confirmingArticleId === art.id ? "Klik sekali lagi untuk menghapus" : "Hapus"}
                    >
                      {confirmingArticleId === art.id ? "Yakin?" : <Trash2 size={16} />}
                    </button>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  {/* Meta */}
                  <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase mb-2">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} /> {art.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <User size={11} /> {art.author}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors mb-2">
                    {art.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>

                {/* Read Button */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6">
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded uppercase">Waktu Baca: Bebas</span>
                  <span className="text-xs font-black text-emerald-700 flex items-center gap-1.5 group-hover:underline">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Reader Modal Overlay */}
        {activeReaderArticle && (
          <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              <div
                className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity"
                onClick={handleCloseReader}
              />

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <div className="relative z-10 inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full border border-slate-100">
                
                {/* Header Close Panel */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
                  <span className="text-xs font-black text-emerald-700 uppercase bg-emerald-100 px-3 py-1 rounded-full">
                    Membaca Artikel: {activeReaderArticle.category}
                  </span>
                  
                  <button
                    onClick={handleCloseReader}
                    className="p-1 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-10 max-h-[75vh] overflow-y-auto space-y-6">
                  
                  {/* Banner Image */}
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative group/banner">
                    <img
                      src={activeReaderArticle.imageUrl}
                      alt={activeReaderArticle.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${isEditable ? "cursor-pointer hover:brightness-90 transition-all" : ""}`}
                      onClick={() => isEditable && setShowImagePicker(!showImagePicker)}
                    />

                    {isEditable && (
                      <button
                        onClick={() => setShowImagePicker(!showImagePicker)}
                        className="absolute top-4 right-4 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer z-10 active:scale-95"
                      >
                        <Edit3 size={12} />
                        {showImagePicker ? "Tutup Edit" : "Ganti Gambar Sampul"}
                      </button>
                    )}

                    {isEditable && showImagePicker && (
                      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex flex-col justify-end p-4 z-20">
                        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-emerald-100 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="block text-xs font-black text-emerald-800 uppercase tracking-wider">
                              Pilih Gambar Sampul (Admin)
                            </span>
                            <button
                              onClick={() => setShowImagePicker(false)}
                              className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase cursor-pointer"
                            >
                              Selesai
                            </button>
                          </div>
                          
                          {/* Presets */}
                          <div className="grid grid-cols-5 gap-2">
                            {imagePresets.map((preset) => (
                              <button
                                key={preset.name}
                                type="button"
                                onClick={() => handleUpdateReaderArticle({ ...activeReaderArticle, imageUrl: preset.url })}
                                className={`group relative aspect-video rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                                  activeReaderArticle.imageUrl === preset.url ? "border-emerald-600 ring-2 ring-emerald-500/20 scale-95" : "border-transparent hover:scale-105"
                                }`}
                              >
                                <img
                                  src={preset.url}
                                  alt={preset.name}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 text-[7px] font-bold text-white text-center py-0.5 truncate">
                                  {preset.name}
                                </span>
                              </button>
                            ))}
                          </div>

                          {/* Custom URL Input */}
                          <div className="space-y-1">
                            <span className="block text-[10px] font-bold text-slate-500">Atau masukkan URL gambar kustom:</span>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={activeReaderArticle.imageUrl}
                                onChange={(e) => handleUpdateReaderArticle({ ...activeReaderArticle, imageUrl: e.target.value })}
                                placeholder="Masukkan URL foto kustom..."
                                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-mono"
                              />
                              {activeReaderArticle.imageUrl !== "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600" && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateReaderArticle({ ...activeReaderArticle, imageUrl: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600" })}
                                  className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[10px] rounded-xl transition-all cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Local File Upload */}
                          <div className="space-y-1 pt-1 border-t border-emerald-100/50">
                            <span className="block text-[10px] font-bold text-slate-500">Atau upload gambar dari Laptop Admin:</span>
                            <label className="flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-dashed border-emerald-300 hover:border-emerald-400 rounded-xl px-4 py-2 cursor-pointer text-xs font-black text-emerald-800 transition-all select-none shadow-xs active:scale-[0.98]">
                              <Upload size={13} className="text-emerald-600" />
                              <span>Pilih File Gambar dari Laptop</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleLocalFileUpload(e, false)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                    <EditableText
                      value={activeReaderArticle.title}
                      onSave={(val) => handleUpdateReaderArticle({ ...activeReaderArticle, title: val })}
                      isEditable={isEditable}
                      label="Judul Artikel"
                    />
                  </h2>

                  {/* Metadata info */}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 font-bold uppercase pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-1">
                      <Calendar size={13} /> Tanggal: &nbsp;
                      <EditableText
                        value={activeReaderArticle.date}
                        onSave={(val) => handleUpdateReaderArticle({ ...activeReaderArticle, date: val })}
                        isEditable={isEditable}
                        label="Tanggal Terbit"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <User size={13} /> Penulis: &nbsp;
                      <EditableText
                        value={activeReaderArticle.author}
                        onSave={(val) => handleUpdateReaderArticle({ ...activeReaderArticle, author: val })}
                        isEditable={isEditable}
                        label="Nama Penulis"
                      />
                    </div>
                    <div>
                      Waktu Baca: &nbsp;
                      <span className="text-emerald-700 font-extrabold normal-case">Tidak Terbatas (Bebas)</span>
                    </div>
                  </div>

                  {/* Excerpt Summary */}
                  <div className="bg-slate-50 border-l-4 border-emerald-600 rounded-xl p-4 italic text-sm text-slate-600 leading-relaxed">
                    <EditableText
                      value={activeReaderArticle.excerpt}
                      onSave={(val) => handleUpdateReaderArticle({ ...activeReaderArticle, excerpt: val })}
                      type="textarea"
                      isEditable={isEditable}
                      label="Ringkasan Pendek (Summary)"
                    />
                  </div>

                  {/* Full Text Content */}
                  <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line font-medium">
                    <EditableText
                      value={activeReaderArticle.content}
                      onSave={(val) => handleUpdateReaderArticle({ ...activeReaderArticle, content: val })}
                      type="textarea"
                      isEditable={isEditable}
                      label="Isi Artikel Lengkap"
                    />
                  </div>

                </div>

                {/* Footer close */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 text-right">
                  <button
                    onClick={handleCloseReader}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    Tutup Pustaka
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Custom Add Article Modal Overlay */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              <div
                className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity"
                onClick={() => setIsAddModalOpen(false)}
              />

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <div className="relative z-10 inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full border border-slate-100">
                
                {/* Header close panel */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
                  <span className="text-sm font-black text-emerald-800 uppercase flex items-center gap-2">
                    <BookOpen size={16} className="text-emerald-600" />
                    Buat Artikel Edukasi Baru
                  </span>
                  
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-1 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmitNewArticle} className="p-6 sm:p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                  
                  {/* Title */}
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Judul Artikel *</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Masukkan judul artikel yang menarik..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-medium"
                    />
                  </div>

                  {/* Category & Info Waktu Baca */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Kategori *</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-medium cursor-pointer"
                      >
                        <option value="Agro-Marine">Agro-Marine</option>
                        <option value="Kewirausahaan">Kewirausahaan</option>
                        <option value="Cerita Komunitas">Cerita Komunitas</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Waktu Baca</label>
                      <div className="w-full bg-slate-100/80 border border-slate-200/60 rounded-xl px-4 py-3 text-xs text-slate-500 font-bold flex items-center gap-2 select-none">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Tidak Terbatas (Santai & Bebas)
                      </div>
                    </div>
                  </div>

                  {/* Author */}
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Nama Penulis</label>
                    <input
                      type="text"
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      placeholder="Contoh: Tim Riset THP UTU (Default: Penulis Mahasiswa UTU)"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-medium"
                    />
                  </div>

                  {/* Banner Image Preset & Input */}
                  <div className="space-y-3">
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Pilih Foto Sampul (Banner)</label>
                    
                    {/* Live Image Preview */}
                    {newImageUrl && (
                      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-xs">
                        <img
                          src={newImageUrl}
                          alt="Pratinjau Sampul Baru"
                          className="w-full h-full object-cover transition-all duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600";
                          }}
                        />
                        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black text-white uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          Pratinjau Sampul Terpilih
                        </div>
                        {newImageUrl !== "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600" && (
                          <button
                            type="button"
                            onClick={() => setNewImageUrl("https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600")}
                            className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                            title="Reset ke default"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-5 gap-2">
                      {imagePresets.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setNewImageUrl(preset.url)}
                          className={`group relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                            newImageUrl === preset.url ? "border-emerald-600 ring-2 ring-emerald-500/20 scale-95" : "border-transparent"
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-slate-900/60 text-[8px] font-bold text-white text-center py-0.5 truncate">
                            {preset.name}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-1 flex flex-col gap-2">
                      <input
                        type="text"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        placeholder="Atau masukkan URL gambar kustom..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-mono"
                      />
                      
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Atau:</span>
                        <label className="flex-1 flex items-center justify-center gap-2 bg-emerald-50/60 hover:bg-emerald-100/80 border border-dashed border-emerald-300 hover:border-emerald-400 rounded-xl px-4 py-2.5 cursor-pointer text-xs font-bold text-emerald-800 transition-all select-none">
                          <Upload size={14} className="text-emerald-600 animate-pulse" />
                          <span>Pilih File Gambar dari Laptop Admin</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleLocalFileUpload(e, true)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Excerpt Summary */}
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Ringkasan Pendek (Excerpt) *</label>
                    <textarea
                      required
                      rows={2}
                      value={newExcerpt}
                      onChange={(e) => setNewExcerpt(e.target.value)}
                      placeholder="Tulis ringkasan singkat 1-2 kalimat untuk kartu depan..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-medium"
                    />
                  </div>

                  {/* Main Content */}
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Isi Lengkap Artikel *</label>
                    <textarea
                      required
                      rows={6}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Tulis artikel edukatif atau berita secara lengkap di sini..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-800 font-medium whitespace-pre-line"
                    />
                  </div>

                  {/* Form Actions */}
                  <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md active:scale-95 flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Simpan Artikel
                    </button>
                  </div>

                </form>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
