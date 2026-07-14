import React, { useState, useRef, useEffect } from "react";
import { X, Award, ShieldAlert, Heart, Calendar, Compass, Coins, Star, HelpCircle, Save, Upload, Trash2, MessageSquare, Send, MessageCircle, Check } from "lucide-react";
import { Product, BadgeType, ProductStatus } from "../types";
import { formatRupiah, getBadgeDetails } from "../utils/productUtils";
import EditableText from "./EditableText";
import { compressAndResizeImage } from "../utils/image";
import ProductImage from "./ProductImage";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onUpdateProduct: (updatedProd: Product) => void;
  onAddToCart: (prod: Product) => void;
  onDeleteProduct?: (id: string) => void;
  isEditable: boolean;
}

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  text: string;
  date: string;
  reply?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
}

interface CommentItem {
  id: string;
  name: string;
  text: string;
  date: string;
  reply?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
}

function getDefaultReviews(product: Product): ReviewItem[] {
  return [
    {
      id: "r-1",
      name: "Syarif (Koperasi Bahari Meulaboh)",
      rating: 5,
      text: `Sangat terkesan dengan mutu ${product.name}. Kemasannya rapi, kualitasnya standar uji laboratorium Universitas Teuku Umar, dan harganya sangat bersahabat bagi pelaku industri lokal.`,
      date: "2026-06-20",
      reply: "Terima kasih Pak Syarif! Masukan Anda sangat berharga bagi tim inovator mahasiswa kami untuk terus menjaga mutu.",
      mediaUrl: "https://images.unsplash.com/photo-1549046486-4a3600262456?auto=format&fit=crop&q=80&w=600",
      mediaType: "image"
    },
    {
      id: "r-2",
      name: "Dr. Hendra (Dosen Pembimbing UTU)",
      rating: 5,
      text: `Karya inovasi yang patut diapresiasi tinggi. Mahasiswa tidak hanya menyelesaikan teori, tapi sukses memproduksi solusi agro-marine siap edar.`,
      date: "2026-07-01",
      reply: "Terima kasih banyak atas bimbingannya selama riset di laboratorium ini, Pak!",
      mediaUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&q=80&w=600",
      mediaType: "image"
    }
  ];
}

function getDefaultComments(product: Product): CommentItem[] {
  return [
    {
      id: "c-1",
      name: "Rahmat H.",
      text: `Apakah produk ini sudah memiliki izin edar atau uji lab resmi? Saya lampirkan contoh dokumen standar keamanan pangan yang kami butuhkan.`,
      date: "2026-07-03",
      reply: "Sudah kak! Produk kami telah diuji kualitas di Laboratorium Terpadu UTU Meulaboh dan didampingi proses inkubasi bisnisnya.",
      mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600",
      mediaType: "image"
    },
    {
      id: "c-2",
      name: "Fitriani",
      text: `Apakah melayani pengiriman grosir untuk wilayah luar Aceh Barat?`,
      date: "2026-07-08",
      reply: "Sangat melayani kak! Kami bekerjasama dengan ekspedisi kargo nasional. Silakan masukkan keranjang atau langsung kontak kami."
    }
  ];
}

export default function ProductDetailModal({
  product,
  onClose,
  onUpdateProduct,
  onAddToCart,
  onDeleteProduct,
  isEditable
 }: ProductDetailModalProps) {
  const productFileInputRef = useRef<HTMLInputElement>(null);
  const reviewFileInputRef = useRef<HTMLInputElement>(null);
  const commentFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [confirmingAwardIndex, setConfirmingAwardIndex] = useState<number | null>(null);
  const [showCmsControls, setShowCmsControls] = useState(false);

  // Sub Tab States
  const [activeSubTab, setActiveSubTab] = useState<"detail" | "review" | "comment">("detail");
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);

  // Add Review Form States
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState("");
  const [newReviewMediaUrl, setNewReviewMediaUrl] = useState("");
  const [newReviewMediaType, setNewReviewMediaType] = useState<"image" | "video">("image");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Add Comment Form States
  const [newCommentName, setNewCommentName] = useState("");
  const [newCommentText, setNewCommentText] = useState("");
  const [newCommentMediaUrl, setNewCommentMediaUrl] = useState("");
  const [newCommentMediaType, setNewCommentMediaType] = useState<"image" | "video">("image");
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  // Lightbox view state for viewing high-quality verification media
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxType, setLightboxType] = useState<"image" | "video" | null>(null);

  // Replies states map for CMS response
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  // Dynamic initialization of reviews and comments per product
  useEffect(() => {
    if (!product) return;

    setActiveSubTab("detail");

    const savedReviews = localStorage.getItem(`seagrow_reviews_${product.id}`);
    if (savedReviews) {
      try {
        setReviews(JSON.parse(savedReviews));
      } catch (e) {
        setReviews(getDefaultReviews(product));
      }
    } else {
      const defReviews = getDefaultReviews(product);
      setReviews(defReviews);
      localStorage.setItem(`seagrow_reviews_${product.id}`, JSON.stringify(defReviews));
    }

    const savedComments = localStorage.getItem(`seagrow_comments_${product.id}`);
    if (savedComments) {
      try {
        setComments(JSON.parse(savedComments));
      } catch (e) {
        setComments(getDefaultComments(product));
      }
    } else {
      const defComments = getDefaultComments(product);
      setComments(defComments);
      localStorage.setItem(`seagrow_comments_${product.id}`, JSON.stringify(defComments));
    }

    setNewReviewName("");
    setNewReviewRating(5);
    setNewReviewText("");
    setNewReviewMediaUrl("");
    setNewReviewMediaType("image");
    setReviewSubmitted(false);
    setNewCommentName("");
    setNewCommentText("");
    setNewCommentMediaUrl("");
    setNewCommentMediaType("image");
    setCommentSubmitted(false);
    setReplyTextMap({});
    setLightboxUrl(null);
    setLightboxType(null);
  }, [product?.id]);

  if (!product) return null;

  const badgeInfo = getBadgeDetails(product.badge);

  const handleReviewFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith("video/");
      
      // If it's a video and too large, we can warn but let's compress/resize if it's an image
      if (!isVideo) {
        try {
          setIsUploading(true);
          const compressed = await compressAndResizeImage(file, 600, 450, 0.6);
          setNewReviewMediaUrl(compressed);
          setNewReviewMediaType("image");
        } catch (err) {
          alert("Gagal memproses gambar ulasan.");
        } finally {
          setIsUploading(false);
        }
      } else {
        // Handle video - read as data URL or create local object URL
        // Data URL is best for localStorage persistence
        if (file.size > 8 * 1024 * 1024) {
          alert("Ukuran video terlalu besar. Maksimal video bukti keaslian adalah 8MB.");
          return;
        }
        setIsUploading(true);
        const reader = new FileReader();
        reader.onload = (event) => {
          setNewReviewMediaUrl(event.target?.result as string);
          setNewReviewMediaType("video");
          setIsUploading(false);
        };
        reader.onerror = () => {
          alert("Gagal memproses video bukti.");
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleCommentFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith("video/");
      if (!isVideo) {
        try {
          setIsUploading(true);
          const compressed = await compressAndResizeImage(file, 600, 450, 0.6);
          setNewCommentMediaUrl(compressed);
          setNewCommentMediaType("image");
        } catch (err) {
          alert("Gagal memproses gambar diskusi.");
        } finally {
          setIsUploading(false);
        }
      } else {
        if (file.size > 8 * 1024 * 1024) {
          alert("Ukuran video terlalu besar. Maksimal video diskusi adalah 8MB.");
          return;
        }
        setIsUploading(true);
        const reader = new FileReader();
        reader.onload = (event) => {
          setNewCommentMediaUrl(event.target?.result as string);
          setNewCommentMediaType("video");
          setIsUploading(false);
        };
        reader.onerror = () => {
          alert("Gagal memproses video.");
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewText.trim()) return;

    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      name: newReviewName,
      rating: newReviewRating,
      text: newReviewText,
      date: new Date().toISOString().split("T")[0],
      mediaUrl: newReviewMediaUrl || undefined,
      mediaType: newReviewMediaUrl ? newReviewMediaType : undefined
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem(`seagrow_reviews_${product.id}`, JSON.stringify(updated));
    setReviewSubmitted(true);
    setNewReviewName("");
    setNewReviewText("");
    setNewReviewMediaUrl("");
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentName.trim() || !newCommentText.trim()) return;

    const newComment: CommentItem = {
      id: `comm-${Date.now()}`,
      name: newCommentName,
      text: newCommentText,
      date: new Date().toISOString().split("T")[0],
      mediaUrl: newCommentMediaUrl || undefined,
      mediaType: newCommentMediaUrl ? newCommentMediaType : undefined
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    localStorage.setItem(`seagrow_comments_${product.id}`, JSON.stringify(updated));
    setCommentSubmitted(true);
    setNewCommentName("");
    setNewCommentText("");
    setNewCommentMediaUrl("");
  };

  const handleSaveReviewReply = (reviewId: string, text: string) => {
    if (!text.trim()) return;
    const updated = reviews.map((r) => {
      if (r.id === reviewId) {
        return { ...r, reply: text };
      }
      return r;
    });
    setReviews(updated);
    localStorage.setItem(`seagrow_reviews_${product.id}`, JSON.stringify(updated));
    setReplyTextMap({ ...replyTextMap, [reviewId]: "" });
  };

  const handleSaveCommentReply = (commentId: string, text: string) => {
    if (!text.trim()) return;
    const updated = comments.map((c) => {
      if (c.id === commentId) {
        return { ...c, reply: text };
      }
      return c;
    });
    setComments(updated);
    localStorage.setItem(`seagrow_comments_${product.id}`, JSON.stringify(updated));
    setReplyTextMap({ ...replyTextMap, [commentId]: "" });
  };

  const handleDeleteReview = (reviewId: string) => {
    const updated = reviews.filter((r) => r.id !== reviewId);
    setReviews(updated);
    localStorage.setItem(`seagrow_reviews_${product.id}`, JSON.stringify(updated));
  };

  const handleDeleteComment = (commentId: string) => {
    const updated = comments.filter((c) => c.id !== commentId);
    setComments(updated);
    localStorage.setItem(`seagrow_comments_${product.id}`, JSON.stringify(updated));
  };

  const updateField = (key: keyof Product, value: any) => {
    onUpdateProduct({
      ...product,
      [key]: value
    });
  };

  const handleProductFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsUploading(true);
        const compressed = await compressAndResizeImage(file, 800, 600, 0.7);
        updateField("imageUrl", compressed);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses gambar produk.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleStatusChange = (status: ProductStatus) => {
    updateField("status", status);
  };

  const handleBadgeChange = (badge: BadgeType) => {
    updateField("badge", badge);
  };

  const handleCategoryChange = (category: string) => {
    updateField("category", category);
  };

  const handlePriceChange = (priceText: string) => {
    const num = parseFloat(priceText.replace(/[^0-9]/g, "")) || 0;
    updateField("price", num);
  };

  const handleAddAward = () => {
    const defaultText = "Prestasi Baru (Klik untuk Mengubah)";
    updateField("awards", [...(product.awards || []), defaultText]);
  };

  const handleRemoveAward = (index: number) => {
    if (confirmingAwardIndex === index) {
      const updated = (product.awards || []).filter((_, idx) => idx !== index);
      updateField("awards", updated);
      setConfirmingAwardIndex(null);
    } else {
      setConfirmingAwardIndex(index);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div
          className="fixed inset-0 bg-slate-900/75 transition-opacity"
          aria-hidden="true"
          onClick={onClose}
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>

        {/* Modal body */}
        <div className="inline-block align-bottom bg-white rounded-2xl text-left shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full border border-slate-100 max-h-[90vh] overflow-y-auto relative z-10">
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>

          {/* Banner notification for CMS */}
          {isEditable && (
            <div className="bg-emerald-600 text-white text-xs font-bold text-center py-2 px-4 flex items-center justify-center gap-1.5 shadow-inner">
              <Award size={14} className="animate-spin" />
              <span>CMS Mode Aktif: Klik langsung pada teks/kotak bergaris putus-putus untuk mengedit.</span>
            </div>
          )}

          <div className="grid md:grid-cols-12 gap-0">
            
            {/* LEFT COLUMN: Media Details */}
            <div className="md:col-span-5 bg-slate-50 border-r border-slate-100 p-6 flex flex-col justify-between">
              
              <div>
                <div className="aspect-video md:aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-sm border border-slate-200 mb-4 relative">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Status Overlay */}
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 text-[10px] font-extrabold rounded-full border shadow-sm uppercase ${
                      product.status === "Ready Stock"
                        ? "bg-emerald-600 text-white border-emerald-700"
                        : "bg-cyan-500 text-white border-cyan-600"
                    }`}
                  >
                    {product.status}
                  </span>
                </div>

                {/* Seller / Student Creator Profile Card */}
                <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-xs mb-4">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
                    Mahasiswa Inovator / Kreator
                  </h4>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs">
                      {product.makerName ? product.makerName[0] : "M"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 truncate">
                        <EditableText
                          value={product.makerName}
                          onSave={(val) => updateField("makerName", val)}
                          isEditable={isEditable}
                          label="Nama Inovator"
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        <EditableText
                          value={product.makerMajor}
                          onSave={(val) => updateField("makerMajor", val)}
                          isEditable={isEditable}
                          label="Prodi / Jurusan & Angkatan"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Edit options for Category, Status, Badge under CMS Mode */}
                {isEditable && (
                  <div className="mt-2 mb-4">
                    <button
                      type="button"
                      onClick={() => setShowCmsControls(!showCmsControls)}
                      className="w-full flex items-center justify-between px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-150 text-emerald-800 text-[11px] font-black rounded-xl transition-all cursor-pointer shadow-2xs hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <span className="flex items-center gap-1.5">
                        <span>🛠️</span>
                        <span>{showCmsControls ? "Sembunyikan" : "Buka"} Kontrol CMS</span>
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-extrabold uppercase">
                        {showCmsControls ? "TUTUP ▲" : "BUKA ▼"}
                      </span>
                    </button>
                    
                    {showCmsControls && (
                      <div className="bg-white border border-emerald-100 rounded-xl p-4 mt-2 space-y-3 shadow-sm animate-in slide-in-from-top-1 duration-150">
                        <h5 className="text-[10px] font-black text-emerald-800 uppercase tracking-wider pb-1 border-b border-slate-100">
                          Pengaturan Admin CMS Produk
                        </h5>
                        
                        {/* Category Dropdown */}
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="font-bold text-slate-600">Ganti Kategori:</span>
                          <select
                            value={product.category}
                            onChange={(e) => handleCategoryChange(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500"
                          >
                            <option value="Agro-Marine">Agro-Marine</option>
                            <option value="Olahan Makanan">Olahan Makanan</option>
                            <option value="Teknologi">Teknologi</option>
                            <option value="Kerajinan">Kerajinan</option>
                            <option value="Jasa">Jasa</option>
                          </select>
                        </div>

                        {/* Status Dropdown */}
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="font-bold text-slate-600">Ganti Status:</span>
                          <select
                            value={product.status}
                            onChange={(e) => handleStatusChange(e.target.value as ProductStatus)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500"
                          >
                            <option value="Ready Stock">Ready Stock</option>
                            <option value="Pre-Order">Pre-Order</option>
                          </select>
                        </div>

                        {/* Badge Dropdown */}
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="font-bold text-slate-600">Ganti Badge Prestasi:</span>
                          <select
                            value={
                              ["none", "Juara Nasional", "Gold Medal", "Silver Medal", "Finalis", "Peserta Kompetisi"].includes(product.badge)
                                ? product.badge
                                : "custom"
                            }
                            onChange={(e) => {
                              if (e.target.value === "custom") {
                                handleBadgeChange("Prestasi Baru");
                              } else {
                                handleBadgeChange(e.target.value as BadgeType);
                              }
                            }}
                            className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500 font-semibold"
                          >
                            <option value="none">Tidak Ada Badge</option>
                            <option value="Juara Nasional">Juara Nasional</option>
                            <option value="Gold Medal">Gold Medal</option>
                            <option value="Silver Medal">Silver Medal</option>
                            <option value="Finalis">Finalis</option>
                            <option value="Peserta Kompetisi">Peserta Kompetisi</option>
                            <option value="custom">✍️ Tulis Kustom / Prestasi Lain...</option>
                          </select>

                          {!["none", "Juara Nasional", "Gold Medal", "Silver Medal", "Finalis", "Peserta Kompetisi"].includes(product.badge) && (
                            <div className="mt-1.5 flex flex-col gap-1 bg-amber-50/60 border border-amber-200/50 p-2 rounded-lg">
                              <span className="text-[10px] text-amber-800 font-extrabold uppercase tracking-wider">
                                ✍️ Tulis Nama Prestasi Kustom:
                              </span>
                              <input
                                type="text"
                                value={product.badge === "Prestasi Baru" ? "" : product.badge}
                                onChange={(e) => handleBadgeChange(e.target.value || "Prestasi Baru")}
                                placeholder="Contoh: Juara 1 Inovasi Aceh 2025"
                                className="w-full bg-white border border-amber-200 focus:border-amber-500 rounded-lg p-1.5 text-xs text-slate-800 font-bold outline-none shadow-2xs transition-all"
                              />
                            </div>
                          )}
                        </div>

                        {/* Image Edit Input */}
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="font-bold text-slate-600">Gambar Produk:</span>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={product.imageUrl}
                              disabled={isUploading}
                              onChange={(e) => updateField("imageUrl", e.target.value)}
                              className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-700 outline-none truncate disabled:opacity-50 focus:border-emerald-500"
                              placeholder="Masukkan URL atau pilih file..."
                            />
                            <input
                              type="file"
                              ref={productFileInputRef}
                              accept="image/*"
                              disabled={isUploading}
                              onChange={handleProductFileChange}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => productFileInputRef.current?.click()}
                              disabled={isUploading}
                              className={`flex items-center gap-1 px-2.5 py-1.5 text-white text-[11px] font-bold rounded-lg cursor-pointer transition-all flex-shrink-0 ${
                                isUploading 
                                  ? "bg-slate-400 cursor-not-allowed" 
                                  : "bg-emerald-600 hover:bg-emerald-700"
                              }`}
                            >
                              <Upload size={12} className={isUploading ? "animate-bounce" : ""} />
                              <span>{isUploading ? "Proses..." : "Pilih Foto"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Views count */}
              <div className="mt-6 pt-4 border-t border-slate-200 text-center text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center justify-center gap-4">
                <span>👁️ {product.views} Dilihat</span>
                <span>🛒 {product.sales} Terjual</span>
              </div>

            </div>

            {/* RIGHT COLUMN: Interactive Details Content */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              
              <div>
                
                {/* Upper Details Info */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-lg">
                    {product.category}
                  </span>
                  
                  {badgeInfo && (
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border shadow-xs ${badgeInfo.class}`}>
                      {badgeInfo.label}
                    </span>
                  )}
                </div>

                {/* Editable Name */}
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                  <EditableText
                    value={product.name}
                    onSave={(val) => updateField("name", val)}
                    isEditable={isEditable}
                    label="Nama Produk"
                  />
                </h3>

                {/* Editable Price */}
                <div className="mt-3 mb-4 bg-slate-50 border border-slate-100 rounded-xl p-4 inline-flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Price Tag</span>
                  {isEditable ? (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-sm font-bold text-slate-500">Rp</span>
                      <input
                        type="text"
                        defaultValue={product.price}
                        onBlur={(e) => handlePriceChange(e.target.value)}
                        className="bg-white border border-emerald-300 rounded-lg px-2.5 py-1 text-base font-black text-slate-800 outline-none w-28"
                        title="Tulis angka mentah lalu klik luar kotak untuk menyimpan"
                      />
                    </div>
                  ) : (
                    <span className="text-2xl font-black text-slate-950 mt-1 leading-none font-poppins">
                      {formatRupiah(product.price)}
                    </span>
                  )}
                </div>

                {/* Quick Navigation Badges for Ulasan & Bukti Media */}
                <div className="flex flex-col gap-2 p-3.5 mb-6 bg-emerald-50/40 border border-emerald-100 rounded-2xl">
                  <span className="text-[10px] text-emerald-800 font-black uppercase tracking-wider block">
                    🔍 LIHAT BUKTI KEASLIAN, ULASAN & KOMENTAR:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveSubTab("review")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 hover:border-amber-300 text-amber-800 text-xs font-black rounded-xl transition-all cursor-pointer active:scale-95 shadow-2xs"
                    >
                      <span>⭐</span>
                      <span>Lihat Ulasan & Bukti Foto/Video ({reviews.length})</span>
                      <span className="text-[8px] bg-amber-600 text-white px-1.5 py-0.5 rounded font-black uppercase">BUKA</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSubTab("comment")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 hover:border-sky-300 text-sky-800 text-xs font-black rounded-xl transition-all cursor-pointer active:scale-95 shadow-2xs"
                    >
                      <span>💬</span>
                      <span>Diskusi & Komentar Tanya Jawab ({comments.length})</span>
                      <span className="text-[8px] bg-sky-600 text-white px-1.5 py-0.5 rounded font-black uppercase">BUKA</span>
                    </button>
                  </div>
                  <p className="text-[9.5px] text-emerald-700/80 leading-relaxed font-semibold">
                    *Gunakan tombol di atas untuk beralih langsung ke ulasan dengan lampiran foto/video bukti fisik unboxing dari kampus Universitas Teuku Umar.
                  </p>
                </div>

                {/* Interactive Sub-Tabs Selector */}
                <div className="flex border-b border-slate-150 mb-6 gap-2 sm:gap-4 scrollbar-thin overflow-x-auto pb-px">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("detail")}
                    className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                      activeSubTab === "detail"
                        ? "border-emerald-600 text-slate-900 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600 font-semibold"
                    }`}
                  >
                    📋 Spesifikasi & Dampak
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("review")}
                    className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      activeSubTab === "review"
                        ? "border-emerald-600 text-slate-900 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600 font-semibold"
                    }`}
                  >
                    ⭐ Ulasan ({reviews.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("comment")}
                    className={`pb-3 text-xs sm:text-sm font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      activeSubTab === "comment"
                        ? "border-emerald-600 text-slate-900 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600 font-semibold"
                    }`}
                  >
                    💬 Diskusi & Komentar ({comments.length})
                  </button>
                </div>

                {/* Sub-Tabs Content */}
                <div className="space-y-6">
                  
                  {/* DETAIL TAB */}
                  {activeSubTab === "detail" && (
                    <div className="space-y-6">
                      {/* Deskripsi */}
                      <div className="border-b border-slate-100 pb-4">
                        <h4 className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight mb-2">
                          <Compass size={16} className="text-emerald-500" />
                          DESKRIPSI PRODUK
                        </h4>
                        <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          <EditableText
                            value={product.description}
                            onSave={(val) => updateField("description", val)}
                            type="textarea"
                            isEditable={isEditable}
                            label="Deskripsi Detail Produk"
                          />
                        </div>
                      </div>

                      {/* Dampak Produk */}
                      <div className="border-b border-slate-100 pb-4">
                        <h4 className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight mb-2 text-rose-600">
                          <Heart size={16} className="text-rose-500 fill-rose-500/20" />
                          DAMPAK PRODUK (SOCIAL & ECO IMPACT)
                        </h4>
                        <div className="text-xs sm:text-sm text-slate-600 leading-relaxed italic bg-rose-50/20 border border-rose-100/50 rounded-xl p-3.5">
                          <EditableText
                            value={product.impact}
                            onSave={(val) => updateField("impact", val)}
                            type="textarea"
                            isEditable={isEditable}
                            label="Dampak Sosial & Lingkungan Produk"
                          />
                        </div>
                      </div>

                      {/* Asal-Usul & Sumber Pendanaan */}
                      <div className="border-b border-slate-100 pb-4">
                        <h4 className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight mb-2">
                          <Calendar size={16} className="text-sky-500" />
                          ASAL-USUL PENGEMBANGAN & PENDANAAN
                        </h4>
                        <div className="space-y-2 text-xs sm:text-sm">
                          <div className="flex gap-2">
                            <span className="font-bold text-slate-500 min-w-[120px]">Asal Kegiatan:</span>
                            <span className="text-slate-800 font-semibold">
                              <EditableText
                                value={product.origin}
                                onSave={(val) => updateField("origin", val)}
                                isEditable={isEditable}
                                label="Asal Usul Pengembangan"
                              />
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <span className="font-bold text-slate-500 min-w-[120px]">Sumber Dana:</span>
                            <span className="text-slate-800 font-semibold">
                              <EditableText
                                value={product.fundingSource}
                                onSave={(val) => updateField("fundingSource", val)}
                                isEditable={isEditable}
                                label="Sumber Pendanaan / Program"
                              />
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Riwayat Prestasi & Penghargaan */}
                      <div>
                        <div className="flex items-center justify-between gap-4 mb-2.5">
                          <h4 className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight">
                            <Award size={16} className="text-amber-500" />
                            RIWAYAT LOMBA & REKAM PRESTASI
                          </h4>
                          {isEditable && (
                            <button
                              type="button"
                              onClick={handleAddAward}
                              className="text-[10px] font-black text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2 py-1 rounded-lg transition-all cursor-pointer"
                            >
                              + Tambah Prestasi
                            </button>
                          )}
                        </div>
                        
                        {product.awards && product.awards.length > 0 ? (
                          <ul className="space-y-2">
                            {product.awards.map((award, index) => (
                              <li
                                key={index}
                                className="flex items-center justify-between gap-2.5 bg-amber-50/30 border border-amber-100/50 rounded-xl p-2.5 text-xs text-amber-900 font-semibold relative group"
                              >
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                  <Star size={13} className="text-amber-500 fill-amber-500/20 flex-shrink-0" />
                                  <span className="flex-1 min-w-0">
                                    <EditableText
                                      value={award}
                                      onSave={(newVal) => {
                                        const updated = [...(product.awards || [])];
                                        updated[index] = newVal;
                                        updateField("awards", updated);
                                      }}
                                      isEditable={isEditable}
                                      label={`Edit Prestasi #${index + 1}`}
                                    />
                                  </span>
                                </div>
                                
                                {isEditable && (
                                  <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                                    {confirmingAwardIndex === index ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveAward(index)}
                                          className="text-white hover:bg-rose-700 bg-rose-600 px-2.5 py-1 rounded-lg transition-all text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer shadow-sm animate-pulse"
                                          title="Konfirmasi hapus"
                                        >
                                          <Check size={11} />
                                          Yakin?
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmingAwardIndex(null)}
                                          className="text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg transition-all text-[10px] font-bold uppercase cursor-pointer"
                                        >
                                          Batal
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmingAwardIndex(index)}
                                        className="text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-lg transition-all text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer shadow-3xs"
                                        title="Hapus prestasi ini"
                                      >
                                        <Trash2 size={11} />
                                        Hapus
                                      </button>
                                    )}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs italic text-slate-400">Belum ada catatan prestasi atau riwayat lomba.</p>
                        )}
                      </div>

                      {/* BUKTI FISIK KEASLIAN (PHOTO & VIDEO GALLERY) */}
                      <div className="border-t border-slate-150 pt-5 mt-6">
                        <h4 className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight mb-3 uppercase">
                          <span className="text-emerald-600">🛡️</span>
                          Bukti Fisik & Ulasan Terverifikasi UTU (Foto & Video)
                        </h4>
                        
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">
                          Berikut adalah foto unboxing, bukti serah-terima fisik, sertifikat uji lab, atau video demo hasil karya mahasiswa yang diunggah langsung oleh pengguna dan civitas akademika Universitas Teuku Umar:
                        </p>

                        {/* Extract and display items that have mediaUrl */}
                        {(() => {
                          const mediaItems = [
                            ...reviews.filter(r => r.mediaUrl).map(r => ({ type: 'review', author: r.name, url: r.mediaUrl, mediaType: r.mediaType, text: r.text, rating: r.rating })),
                            ...comments.filter(c => c.mediaUrl).map(c => ({ type: 'comment', author: c.name, url: c.mediaUrl, mediaType: c.mediaType, text: c.text }))
                          ];

                          if (mediaItems.length === 0) {
                            return (
                              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-center text-xs text-slate-500 font-semibold italic">
                                Belum ada lampiran bukti foto atau video fisik dari konsumen.
                              </div>
                            );
                          }

                          return (
                            <div className="grid grid-cols-2 gap-3">
                              {mediaItems.map((item, idx) => (
                                <div 
                                  key={idx} 
                                  onClick={() => {
                                    setLightboxUrl(item.url || null);
                                    setLightboxType(item.mediaType || "image");
                                  }}
                                  className="group/media-card bg-slate-50 border border-slate-150 rounded-2xl p-2.5 text-left relative overflow-hidden hover:border-emerald-400 transition-all cursor-zoom-in flex flex-col justify-between hover:shadow-xs"
                                >
                                  {/* Media thumbnail */}
                                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-200 border border-slate-100 mb-2">
                                    {item.mediaType === "video" ? (
                                      <div className="relative h-full w-full">
                                        <video src={item.url} className="h-full w-full object-cover" muted playsInline />
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white text-[10px]">
                                          <span className="bg-emerald-600 px-1.5 py-0.5 rounded font-black uppercase text-[8px]">Video Demo ➔</span>
                                        </div>
                                      </div>
                                    ) : (
                                      <img src={item.url} className="h-full w-full object-cover group-hover/media-card:scale-105 transition-transform duration-300" alt="Bukti Fisik" />
                                    )}
                                    <div className="absolute bottom-1 right-1 bg-slate-900/85 px-1.5 py-0.5 rounded text-[8px] text-white font-black uppercase tracking-wider">
                                      Terverifikasi UTU
                                    </div>
                                  </div>

                                  {/* Author & rating if review */}
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-extrabold text-slate-900 text-[10px] truncate">{item.author}</span>
                                      {item.rating && (
                                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1 rounded flex items-center gap-0.5">
                                          ★ {item.rating}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed italic">
                                      "{item.text}"
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* REVIEWS & RATINGS TAB */}
                  {activeSubTab === "review" && (
                    <div className="space-y-6">
                      {/* Rating summary overview card */}
                      <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex items-center justify-between gap-4">
                        <div>
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Rata-rata Rating</span>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-3xl font-black text-slate-900 font-poppins">
                              {reviews.length > 0 
                                ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) 
                                : "5.0"}
                            </span>
                            <span className="text-xs text-slate-400">dari 5 bintang</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={15} className="fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase">{reviews.length} Ulasan Terverifikasi</span>
                        </div>
                      </div>

                      {/* Add Review Form */}
                      <div className="bg-white border border-slate-150 rounded-2xl p-5 space-y-4 shadow-xs">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-2">
                          <MessageCircle size={14} className="text-emerald-600" />
                          Tulis Ulasan & Lampirkan Bukti Keaslian
                        </h4>
                        
                        {reviewSubmitted ? (
                          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 text-xs font-semibold text-center">
                            🎉 Terima kasih! Ulasan Anda berhasil ditambahkan secara lokal untuk verifikasi keaslian produk.
                            <button
                              type="button"
                              onClick={() => setReviewSubmitted(false)}
                              className="text-emerald-700 underline block mx-auto mt-1.5 font-bold hover:text-emerald-800 transition-colors"
                            >
                              Tulis Ulasan Lain
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleAddReview} className="space-y-3.5">
                            <div className="grid sm:grid-cols-2 gap-3.5">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nama Anda *</label>
                                <input
                                  required
                                  type="text"
                                  value={newReviewName}
                                  onChange={(e) => setNewReviewName(e.target.value)}
                                  placeholder="Masukkan nama..."
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white outline-none transition-all focus:border-emerald-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Rating Bintang</label>
                                <div className="flex items-center gap-1.5 pt-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setNewReviewRating(star)}
                                      className="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                                    >
                                      <Star
                                        size={18}
                                        className={`${
                                          star <= newReviewRating
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-slate-300"
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ulasan Singkat *</label>
                              <textarea
                                required
                                rows={2}
                                value={newReviewText}
                                onChange={(e) => setNewReviewText(e.target.value)}
                                placeholder={`Ceritakan kepuasan Anda menggunakan produk ${product.name}...`}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white outline-none transition-all resize-none focus:border-emerald-500"
                              />
                            </div>

                            {/* Photo/Video Attachment upload for authenticity verification */}
                            <div className="bg-slate-50/50 border border-slate-150 rounded-xl p-3 space-y-2">
                              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                                📸 Kirim Bukti Keaslian (Foto atau Video)
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="file"
                                  ref={reviewFileInputRef}
                                  accept="image/*,video/*"
                                  onChange={handleReviewFileChange}
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => reviewFileInputRef.current?.click()}
                                  disabled={isUploading}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                                >
                                  <Upload size={12} className={isUploading ? "animate-spin" : ""} />
                                  <span>{isUploading ? "Memproses..." : "Pilih Foto / Video"}</span>
                                </button>
                                
                                {newReviewMediaUrl && (
                                  <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-150 px-2.5 py-1 rounded-lg">
                                    <span className="text-[10px] text-emerald-800 font-extrabold flex items-center gap-1">
                                      {newReviewMediaType === "video" ? "📹 Video Bukti Siap" : "🖼️ Foto Bukti Siap"}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setNewReviewMediaUrl("")}
                                      className="text-rose-600 hover:text-rose-800 font-extrabold text-[10px] uppercase underline cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                )}
                              </div>
                              <p className="text-[9px] text-slate-400 leading-normal font-medium">
                                *Unggah foto kemasan asli, segel UTU, atau video unboxing Anda untuk memberikan jaminan keaslian bagi calon pembeli lain.
                              </p>

                              {/* Preview Box */}
                              {newReviewMediaUrl && (
                                <div className="mt-2.5 relative inline-block border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-slate-900">
                                  {newReviewMediaType === "video" ? (
                                    <video src={newReviewMediaUrl} className="max-h-24 w-auto object-cover" muted playsInline autoPlay loop />
                                  ) : (
                                    <img src={newReviewMediaUrl} className="max-h-24 w-auto object-cover" alt="Preview bukti ulasan" />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setNewReviewMediaUrl("")}
                                    className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
                                    title="Hapus media"
                                  >
                                    <X size={10} />
                                  </button>
                                </div>
                              )}
                            </div>

                            <button
                              type="submit"
                              disabled={isUploading}
                              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs py-2 px-4 rounded-xl shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Send size={11} />
                              <span>Kirim Ulasan Verifikasi</span>
                            </button>
                          </form>
                        )}
                      </div>

                      {/* List Ulasan */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daftar Ulasan & Bukti Keaslian ({reviews.length})</h4>
                        {reviews.length === 0 ? (
                          <p className="text-xs italic text-slate-400">Belum ada ulasan untuk produk ini. Jadilah yang pertama memberikan ulasan!</p>
                        ) : (
                          <div className="space-y-3.5">
                            {reviews.map((r) => (
                              <div key={r.id} className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-left space-y-2 relative group hover:border-slate-300 transition-colors">
                                {isEditable && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(r.id)}
                                    className="absolute top-4 right-4 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                                    title="Hapus Ulasan"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}

                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-slate-900 text-xs">{r.name}</span>
                                    <span className="text-[9px] text-slate-400 font-semibold">{r.date}</span>
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        size={11}
                                        className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-semibold italic">"{r.text}"</p>

                                {/* Media verification renderer */}
                                {r.mediaUrl && (
                                  <div className="mt-2 pt-1">
                                    <span className="text-[8px] text-slate-400 font-black uppercase tracking-wider block mb-1">
                                      🔍 Lampiran Bukti Keaslian Produk (Klik untuk Membuka):
                                    </span>
                                    <div
                                      onClick={() => {
                                        setLightboxUrl(r.mediaUrl || null);
                                        setLightboxType(r.mediaType || "image");
                                      }}
                                      className="relative inline-block rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs cursor-zoom-in max-w-[180px] hover:border-emerald-400 transition-all group/media"
                                    >
                                      {r.mediaType === "video" ? (
                                        <div className="relative">
                                          <video src={r.mediaUrl} className="max-h-24 w-full object-cover" muted playsInline />
                                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white group-hover/media:bg-black/45 transition-colors">
                                            <span className="bg-emerald-600 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Putar Bukti Video ➔</span>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="relative">
                                          <img src={r.mediaUrl} className="max-h-24 w-full object-cover" alt="Ulasan Bukti Keaslian" />
                                          <div className="absolute inset-0 bg-black/0 flex items-center justify-center text-white group-hover/media:bg-black/30 transition-colors">
                                            <span className="opacity-0 group-hover/media:opacity-100 bg-slate-900/90 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Buka & Perbesar</span>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Seller Reply */}
                                {r.reply ? (
                                  <div className="bg-white border border-emerald-100 rounded-xl p-3 mt-2 text-[11px] leading-relaxed relative">
                                    <div className="flex items-center gap-1 text-emerald-700 font-extrabold mb-1 uppercase text-[9px] tracking-wider">
                                      <Award size={10} />
                                      <span>Tanggapan Pembuat/Penjual (Inovator UTU):</span>
                                    </div>
                                    <p className="text-slate-700 italic font-semibold">"{r.reply}"</p>
                                  </div>
                                ) : (
                                  isEditable && (
                                    <div className="mt-2 pt-2 border-t border-slate-200">
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          placeholder="Tulis balasan inovator..."
                                          value={replyTextMap[r.id] || ""}
                                          onChange={(e) => setReplyTextMap({ ...replyTextMap, [r.id]: e.target.value })}
                                          className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-emerald-500"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleSaveReviewReply(r.id, replyTextMap[r.id] || "")}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider cursor-pointer"
                                        >
                                          Balas
                                        </button>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* DISCUSSION & COMMENTS TAB */}
                  {activeSubTab === "comment" && (
                    <div className="space-y-6">
                      {/* Form tambah komentar */}
                      <div className="bg-white border border-slate-150 rounded-2xl p-5 space-y-4 shadow-xs">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-2">
                          <MessageSquare size={14} className="text-emerald-600" />
                          Tanya Jawab / Diskusi Produk & Bukti Lapangan
                        </h4>
                        
                        {commentSubmitted ? (
                          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-4 text-xs font-semibold text-center">
                            🎉 Pertanyaan Anda berhasil dikirim secara lokal. Pembuat produk (mahasiswa inovator) akan segera merespon!
                            <button
                              type="button"
                              onClick={() => setCommentSubmitted(false)}
                              className="text-emerald-700 underline block mx-auto mt-1.5 font-bold hover:text-emerald-800 transition-colors"
                            >
                              Kirim Pertanyaan Lain
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleAddComment} className="space-y-3.5">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nama Anda *</label>
                              <input
                                required
                                type="text"
                                value={newCommentName}
                                onChange={(e) => setNewCommentName(e.target.value)}
                                placeholder="Masukkan nama..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white outline-none transition-all focus:border-emerald-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pertanyaan atau Diskusi *</label>
                              <textarea
                                required
                                rows={2}
                                value={newCommentText}
                                onChange={(e) => setNewCommentText(e.target.value)}
                                placeholder="Apakah bisa dikirim instan? Atau butuh penyimpanan kulkas? Tanyakan di sini..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:bg-white outline-none transition-all resize-none focus:border-emerald-500"
                              />
                            </div>

                            {/* Comment Attachment */}
                            <div className="bg-slate-50/50 border border-slate-150 rounded-xl p-3 space-y-2">
                              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                                📎 Lampirkan Foto / Video Pendukung (Opsional)
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="file"
                                  ref={commentFileInputRef}
                                  accept="image/*,video/*"
                                  onChange={handleCommentFileChange}
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => commentFileInputRef.current?.click()}
                                  disabled={isUploading}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                                >
                                  <Upload size={12} className={isUploading ? "animate-spin" : ""} />
                                  <span>{isUploading ? "Memproses..." : "Pilih File Media"}</span>
                                </button>
                                
                                {newCommentMediaUrl && (
                                  <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-150 px-2.5 py-1 rounded-lg">
                                    <span className="text-[10px] text-emerald-800 font-extrabold flex items-center gap-1">
                                      {newCommentMediaType === "video" ? "📹 Video Lampiran Siap" : "🖼️ Foto Lampiran Siap"}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setNewCommentMediaUrl("")}
                                      className="text-rose-600 hover:text-rose-800 font-extrabold text-[10px] uppercase underline cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Preview Box for Comment */}
                              {newCommentMediaUrl && (
                                <div className="mt-2.5 relative inline-block border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-slate-900">
                                  {newCommentMediaType === "video" ? (
                                    <video src={newCommentMediaUrl} className="max-h-24 w-auto object-cover" muted playsInline autoPlay loop />
                                  ) : (
                                    <img src={newCommentMediaUrl} className="max-h-24 w-auto object-cover" alt="Preview lampiran diskusi" />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setNewCommentMediaUrl("")}
                                    className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
                                    title="Hapus media"
                                  >
                                    <X size={10} />
                                  </button>
                                </div>
                              )}
                            </div>

                            <button
                              type="submit"
                              disabled={isUploading}
                              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs py-2 px-4 rounded-xl shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Send size={11} />
                              <span>Kirim Pertanyaan</span>
                            </button>
                          </form>
                        )}
                      </div>

                      {/* List Diskusi */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Alur Diskusi ({comments.length})</h4>
                        {comments.length === 0 ? (
                          <p className="text-xs italic text-slate-400">Belum ada diskusi untuk produk ini. Kirim pertanyaan jika ada hal yang kurang jelas!</p>
                        ) : (
                          <div className="space-y-3.5">
                            {comments.map((c) => (
                              <div key={c.id} className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-left space-y-2 relative group hover:border-slate-300 transition-colors">
                                {isEditable && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(c.id)}
                                    className="absolute top-4 right-4 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                                    title="Hapus Diskusi"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}

                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-slate-900 text-xs">{c.name}</span>
                                  <span className="text-[9px] text-slate-400 font-semibold">{c.date}</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-semibold">Q: {c.text}</p>

                                {/* Comment media attachment */}
                                {c.mediaUrl && (
                                  <div className="mt-2 pt-1">
                                    <span className="text-[8px] text-slate-400 font-black uppercase tracking-wider block mb-1">
                                      📎 Media Pendukung (Klik untuk Membuka):
                                    </span>
                                    <div
                                      onClick={() => {
                                        setLightboxUrl(c.mediaUrl || null);
                                        setLightboxType(c.mediaType || "image");
                                      }}
                                      className="relative inline-block rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs cursor-zoom-in max-w-[180px] hover:border-emerald-400 transition-all group/media"
                                    >
                                      {c.mediaType === "video" ? (
                                        <div className="relative">
                                          <video src={c.mediaUrl} className="max-h-24 w-full object-cover" muted playsInline />
                                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white group-hover/media:bg-black/45 transition-colors">
                                            <span className="bg-emerald-600 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Putar Lampiran Video ➔</span>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="relative">
                                          <img src={c.mediaUrl} className="max-h-24 w-full object-cover" alt="Lampiran Diskusi" />
                                          <div className="absolute inset-0 bg-black/0 flex items-center justify-center text-white group-hover/media:bg-black/30 transition-colors">
                                            <span className="opacity-0 group-hover/media:opacity-100 bg-slate-900/90 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Buka & Perbesar</span>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Seller Reply */}
                                {c.reply ? (
                                  <div className="bg-white border border-emerald-100 rounded-xl p-3 mt-2 text-[11px] leading-relaxed">
                                    <div className="flex items-center gap-1 text-emerald-700 font-extrabold mb-1 uppercase text-[9px] tracking-wider">
                                      <Award size={10} />
                                      <span>Tanggapan Pembuat/Penjual (Inovator UTU):</span>
                                    </div>
                                    <p className="text-slate-700 italic font-semibold">"A: {c.reply}"</p>
                                  </div>
                                ) : (
                                  isEditable && (
                                    <div className="mt-2 pt-2 border-t border-slate-200">
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          placeholder="Tulis jawaban inovator..."
                                          value={replyTextMap[c.id] || ""}
                                          onChange={(e) => setReplyTextMap({ ...replyTextMap, [c.id]: e.target.value })}
                                          className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-emerald-500"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleSaveCommentReply(c.id, replyTextMap[c.id] || "")}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider cursor-pointer"
                                        >
                                          Jawab
                                        </button>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>

              </div>

              {/* Modal footer / add to cart CTA */}
              <div className="border-t border-slate-100 pt-6 mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-400 font-semibold leading-relaxed flex-1">
                  *Pemesanan online disalurkan langsung via WhatsApp mahasiswa bersangkutan / Admin SeaGrow UTU.
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                  {onDeleteProduct && isEditable && (
                    <button
                      onClick={() => {
                        if (isConfirmingDelete) {
                          onDeleteProduct(product.id);
                          onClose();
                          setIsConfirmingDelete(false);
                        } else {
                          setIsConfirmingDelete(true);
                        }
                      }}
                      onMouseLeave={() => setIsConfirmingDelete(false)}
                      className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl transition-all cursor-pointer w-full sm:w-auto font-extrabold text-xs border ${
                        isConfirmingDelete
                          ? "bg-rose-600 hover:bg-rose-700 text-white border-rose-700 animate-pulse"
                          : "bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 border-rose-200"
                      }`}
                      title={isConfirmingDelete ? "Klik lagi untuk menghapus permanen" : "Hapus Produk"}
                    >
                      <Trash2 size={14} />
                      <span>{isConfirmingDelete ? "Yakin Hapus? (Klik Lagi)" : "Hapus Produk"}</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => {
                      onAddToCart(product);
                      onClose();
                    }}
                    className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm transition-all transform active:scale-95 shadow-lg shadow-emerald-200/50 cursor-pointer w-full sm:w-auto"
                  >
                    <Coins size={16} />
                    <span>Masukkan Keranjang ({formatRupiah(product.price)})</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Lightbox Media Overlay Viewer */}
      {lightboxUrl && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => {
            setLightboxUrl(null);
            setLightboxType("image");
          }}
        >
          <button
            type="button"
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5 transition-colors cursor-pointer border border-white/20 hover:scale-105 active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxUrl(null);
              setLightboxType("image");
            }}
          >
            <X size={20} />
          </button>

          <div 
            className="relative max-w-4xl max-h-[80vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxType === "video" ? (
              <video 
                src={lightboxUrl} 
                className="max-h-[75vh] max-w-full rounded-2xl shadow-2xl border border-white/10" 
                controls 
                autoPlay 
                playsInline
              />
            ) : (
              <img 
                src={lightboxUrl} 
                className="max-h-[75vh] max-w-full object-contain rounded-2xl shadow-2xl border border-white/10" 
                alt="Bukti Keaslian Resolusi Tinggi" 
              />
            )}
          </div>

          <div className="mt-4 text-center text-white/85 text-xs font-semibold select-none bg-slate-900/90 px-4 py-2 rounded-full border border-white/5">
            <span>{lightboxType === "video" ? "📹 Pemutar Video Bukti Keaslian" : "🖼️ Bukti Keaslian Fisik Terverifikasi"}</span>
            <span className="mx-2 text-white/30">•</span>
            <button 
              type="button"
              className="text-emerald-400 hover:text-emerald-300 underline font-bold cursor-pointer"
              onClick={() => {
                setLightboxUrl(null);
                setLightboxType("image");
              }}
            >
              Tutup Galeri
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
