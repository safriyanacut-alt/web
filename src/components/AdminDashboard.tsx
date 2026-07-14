import React, { useState } from "react";
import {
  ShieldCheck,
  Package,
  Handshake,
  Mail,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Calendar,
  User,
  Building2,
  FileText,
  BadgeAlert,
  Inbox,
  ShoppingCart,
  TrendingUp,
  MapPin,
  Download,
  Megaphone,
  Check,
  Search,
  Users,
  Award,
  Upload,
  QrCode
} from "lucide-react";
import { Product, CollaborationSubmission, ContactSubmission, Order, HomepageSettings } from "../types";
import { formatRupiah } from "../utils/productUtils";
import { compressAndResizeImage } from "../utils/image";

interface AdminDashboardProps {
  products: Product[];
  onUpdateProduct: (prod: Product) => void;
  onDeleteProduct: (id: string) => void;
  collaborations: CollaborationSubmission[];
  onDeleteCollaboration: (id: string) => void;
  contacts: ContactSubmission[];
  onDeleteContact: (id: string) => void;
  isEditable: boolean;
  onSelectProduct: (prod: Product) => void;
  orders: Order[];
  onUpdateOrder: (ord: Order) => void;
  onDeleteOrder: (id: string) => void;
  settings: HomepageSettings;
  onUpdateSettings: (settings: HomepageSettings) => void;
}

type AdminTab = "curation" | "orders" | "sellers" | "collab" | "contact" | "announcements";

export default function AdminDashboard({
  products,
  onUpdateProduct,
  onDeleteProduct,
  collaborations,
  onDeleteCollaboration,
  contacts,
  onDeleteContact,
  isEditable,
  onSelectProduct,
  orders = [],
  onUpdateOrder,
  onDeleteOrder,
  settings,
  onUpdateSettings
}: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<AdminTab>("curation");
  const [confirmingApproveId, setConfirmingApproveId] = useState<string | null>(null);
  const [confirmingRejectId, setConfirmingRejectId] = useState<string | null>(null);

  // Search and filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");

  // Local state for live announcement editor
  const [localAnnouncement, setLocalAnnouncement] = useState(settings.announcement || "");
  const [localShowAnnounce, setLocalShowAnnounce] = useState(!!settings.showAnnouncement);
  const [isAnnouncementSaved, setIsAnnouncementSaved] = useState(false);

  // Local state for global QRIS barcode editor
  const [localQrisUrl, setLocalQrisUrl] = useState(settings.qrisBarcodeUrl || "");
  const [isQrisSaved, setIsQrisSaved] = useState(false);

  // Filter pending and approved products
  const pendingProducts = products.filter((p) => p.status === "Pending");
  const approvedProducts = products.filter((p) => p.status !== "Pending");

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "producer":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "buyer":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "innovator":
        return "bg-sky-100 text-sky-800 border-sky-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "producer":
        return "Nelayan / Petani Lokal";
      case "buyer":
        return "Mitra Strategis / Buyer";
      case "innovator":
        return "Mahasiswa / Inventor Baru";
      default:
        return role;
    }
  };

  // Extract unique student sellers / innovators list
  const studentSellers = React.useMemo(() => {
    const sellersMap = new Map<string, {
      name: string;
      major: string;
      productsCount: number;
      totalViews: number;
      totalSales: number;
      primaryCategory: string;
      awards: string[];
    }>();

    products.forEach((p) => {
      const key = `${p.makerName.trim()}-${p.makerMajor.trim()}`;
      const existing = sellersMap.get(key);
      if (existing) {
        existing.productsCount += 1;
        existing.totalViews += p.views || 0;
        existing.totalSales += p.sales || 0;
        if (p.badge && p.badge !== "none" && !existing.awards.includes(p.badge)) {
          existing.awards.push(p.badge);
        }
      } else {
        sellersMap.set(key, {
          name: p.makerName,
          major: p.makerMajor,
          productsCount: 1,
          totalViews: p.views || 0,
          totalSales: p.sales || 0,
          primaryCategory: p.category,
          awards: p.badge && p.badge !== "none" ? [p.badge] : []
        });
      }
    });

    return Array.from(sellersMap.values());
  }, [products]);

  // Handle live announcement save
  const handleSaveAnnouncement = () => {
    onUpdateSettings({
      ...settings,
      announcement: localAnnouncement,
      showAnnouncement: localShowAnnounce
    });
    setIsAnnouncementSaved(true);
    setTimeout(() => setIsAnnouncementSaved(false), 2000);
  };

  // Handle saving QRIS settings
  const handleSaveQrisUrl = (newUrl: string) => {
    onUpdateSettings({
      ...settings,
      qrisBarcodeUrl: newUrl
    });
    setLocalQrisUrl(newUrl);
    setIsQrisSaved(true);
    setTimeout(() => setIsQrisSaved(false), 2000);
  };

  const handleQrisFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file terlalu besar! Silakan gunakan gambar di bawah 10 MB.");
        e.target.value = "";
        return;
      }
      try {
        // Compress and resize image to max 800px so it fits well and loads super fast
        const compressedBase64 = await compressAndResizeImage(file, 800, 800, 0.75);
        handleSaveQrisUrl(compressedBase64);
      } catch (err) {
        console.error("Gagal memproses gambar QRIS:", err);
        alert("Gagal memproses gambar. Silakan gunakan format file gambar lain.");
      } finally {
        e.target.value = "";
      }
    }
  };

  // Mock export to CSV for Google Form responses
  const handleExportGForm = (type: "collaboration" | "contact" | "submissions") => {
    let headers = "";
    let rows = "";
    let filename = "";

    if (type === "collaboration") {
      headers = "ID,Nama,Organisasi,Kontak WA/Telp,Pesan Kolaborasi,Peran,Pilihan Program,Tanggal Masuk\n";
      rows = collaborations.map(c => 
        `"${c.id}","${c.name.replace(/"/g, '""')}","${(c.org || "").replace(/"/g, '""')}","${c.contact}","${c.message.replace(/"/g, '""')}","${c.role}","${c.optionLabel}","${c.createdAt}"`
      ).join("\n");
      filename = "SeaGrow_Tanggapan_GForm_Kemitraan.csv";
    } else if (type === "contact") {
      headers = "ID,Nama Pengirim,Email,Pesan Pengunjung,Tanggal Masuk\n";
      rows = contacts.map(c => 
        `"${c.id}","${c.name.replace(/"/g, '""')}","${c.email}","${c.message.replace(/"/g, '""')}","${c.createdAt}"`
      ).join("\n");
      filename = "SeaGrow_Tanggapan_GForm_HubungiKami.csv";
    } else {
      headers = "ID,Nama Produk,Kategori,Harga,Status,Nama Inovator,Jurusan,Pendidikan,Badge Penghargaan\n";
      rows = products.map(p => 
        `"${p.id}","${p.name.replace(/"/g, '""')}","${p.category}","${p.price}","${p.status}","${p.makerName.replace(/"/g, '""')}","${p.makerMajor}","${p.origin}","${p.badge}"`
      ).join("\n");
      filename = "SeaGrow_Data_Submit_Karya_Mahasiswa.csv";
    }

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`🎉 Laporan Tanggapan G-Form Berhasil Diunduh!\n\nFile "${filename}" telah disimulasikan dan dibuat dari penyimpanan internal untuk kebutuhan administrasi Inkubator Universitas Teuku Umar.`);
  };

  // Total metrics
  const totalRevenueAllOrders = orders
    .filter(o => o.status === "Selesai")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Filtered collaborations
  const filteredCollaborations = collaborations.filter((collab) => {
    const matchesSearch = collab.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (collab.org && collab.org.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          collab.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || collab.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Filtered orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          order.customerPhone.includes(searchQuery) ||
                          order.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = orderStatusFilter === "all" || order.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="py-12 bg-slate-50 min-h-screen" id="admin-cms-dashboard-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header section with brand and description */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 border-b border-slate-200/60 pb-6">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="text-emerald-600 animate-pulse" size={32} />
              <span>Admin & Service Provider Hub</span>
              <span className="text-xs font-black bg-emerald-600 text-white px-3 py-1 rounded-full uppercase tracking-wider">
                Inkubator Bisnis UTU
              </span>
            </h2>
            <p className="text-slate-500 mt-1 text-xs sm:text-sm font-semibold leading-relaxed">
              Pusat kurasi karya mahasiswa, pemantauan transaksi pembeli, manajemen data kemitraan, serta publikasi pengumuman global secara instan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleExportGForm("submissions")}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-extrabold text-xs rounded-xl shadow-xs border border-slate-200 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Download size={14} className="text-emerald-600" />
              <span>Ekspor Data Produk (CSV)</span>
            </button>
          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {/* Review Pending Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${pendingProducts.length > 0 ? "bg-amber-100 text-amber-800 animate-pulse" : "bg-slate-100 text-slate-500"}`}>
              <BadgeAlert size={22} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Antrean Review</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{pendingProducts.length} Karya</span>
              <span className="text-[9px] text-amber-600 block font-bold mt-0.5">
                {pendingProducts.length > 0 ? "Menunggu persetujuan" : "Semua bersih"}
              </span>
            </div>
          </div>

          {/* Total Revenue Secured Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100">
              <TrendingUp size={22} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Omzet Terverifikasi</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{formatRupiah(totalRevenueAllOrders)}</span>
              <span className="text-[9px] text-slate-400 block font-semibold mt-0.5">Dari transaksi pembeli selesai</span>
            </div>
          </div>

          {/* Active Students Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-sky-50 text-sky-800 rounded-2xl border border-sky-100">
              <Users size={22} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Mitra Inovator</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{studentSellers.length} Mahasiswa</span>
              <span className="text-[9px] text-slate-400 block font-semibold mt-0.5">Lintas Fakultas & Jurusan UTU</span>
            </div>
          </div>

          {/* Form Sinergi Kemitraan Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-800 rounded-2xl border border-indigo-100">
              <Handshake size={22} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Sinergi Luar</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{collaborations.length} Pengajuan</span>
              <span className="text-[9px] text-slate-400 block font-semibold mt-0.5">Tanggapan G-Form mitra</span>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 mb-6 bg-white p-2 rounded-2xl shadow-xs gap-1 overflow-x-auto max-w-full">
          <button
            onClick={() => { setActiveSubTab("curation"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "curation"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Package size={14} />
            <span>Kurasi Karya</span>
            {pendingProducts.length > 0 && (
              <span className="h-4 px-1.5 flex items-center justify-center rounded-full bg-amber-500 text-[9px] text-white font-black animate-bounce">
                {pendingProducts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab("orders"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "orders"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <ShoppingCart size={14} />
            <span>Transaksi Pembeli</span>
            {orders.filter(o => o.status === "Tertunda").length > 0 && (
              <span className="h-4 px-1.5 flex items-center justify-center rounded-full bg-amber-500 text-[9px] text-white font-black">
                {orders.filter(o => o.status === "Tertunda").length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab("sellers"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "sellers"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users size={14} />
            <span>Direktori Inovator</span>
          </button>
          
          <button
            onClick={() => { setActiveSubTab("collab"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "collab"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Handshake size={14} />
            <span>GForm Sinergi</span>
            {collaborations.length > 0 && (
              <span className="h-4 px-1.5 flex items-center justify-center rounded-full bg-indigo-500 text-[9px] text-white font-black">
                {collaborations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab("contact"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "contact"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Mail size={14} />
            <span>GForm Kontak</span>
            {contacts.length > 0 && (
              <span className="h-4 px-1.5 flex items-center justify-center rounded-full bg-sky-500 text-[9px] text-white font-black">
                {contacts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveSubTab("announcements"); setSearchQuery(""); }}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeSubTab === "announcements"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Megaphone size={14} />
            <span>Pemberitahuan Global</span>
          </button>
        </div>

        {/* Search Bar for filtering items inside active panel */}
        {["collab", "orders", "sellers"].includes(activeSubTab) && (
          <div className="mb-6 bg-white p-4 rounded-2xl border border-slate-150 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeSubTab === "orders" 
                    ? "Cari nama pembeli, nomor telepon, atau ID pesanan..."
                    : activeSubTab === "sellers"
                    ? "Cari nama mahasiswa atau asal jurusan..."
                    : "Cari nama pengirim kemitraan, instansi, isi pesan..."
                }
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none font-semibold text-slate-800"
              />
            </div>

            {activeSubTab === "collab" && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Peran:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="border border-slate-200 rounded-xl text-xs p-2 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none font-bold text-slate-700 bg-white"
                >
                  <option value="all">Semua Peran</option>
                  <option value="producer">Penyedia Bahan / Produsen</option>
                  <option value="buyer">Pembeli Strategis / Buyer</option>
                  <option value="innovator">Inovator / Akademisi</option>
                </select>
                
                <button
                  onClick={() => handleExportGForm("collaboration")}
                  className="p-2 text-indigo-700 bg-indigo-50 border border-indigo-150 hover:bg-indigo-100 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Ekspor tanggapan ini"
                >
                  <Download size={14} />
                  <span className="hidden md:inline">Ekspor Excel</span>
                </button>
              </div>
            )}

            {activeSubTab === "orders" && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status:</span>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="border border-slate-200 rounded-xl text-xs p-2 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none font-bold text-slate-700 bg-white"
                >
                  <option value="all">Semua Transaksi</option>
                  <option value="Tertunda">Tertunda (Konfirmasi)</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Sub-tab Content Panels */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-150">
          
          {/* PANEL 1: PRODUCT CURATION */}
          {activeSubTab === "curation" && (
            <div id="panel-curation" className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Kurasi Pengajuan Karya Mahasiswa</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Produk yang didaftarkan melalui form "Submit Produk"</p>
                </div>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                  Antrean: {pendingProducts.length} Produk
                </span>
              </div>

              {pendingProducts.length === 0 ? (
                <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <span className="text-3xl">✨</span>
                  <p className="text-sm font-bold text-slate-800 mt-2">Semua Karya Mahasiswa Telah Dikurasi</p>
                  <p className="text-xs text-slate-400 mt-1">Belum ada karya inovasi baru yang mengantre persetujuan Inkubator UTU.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingProducts.map((p) => (
                    <div
                      key={p.id}
                      className="border border-amber-150 rounded-2xl p-5 bg-amber-50/5 hover:bg-amber-50/10 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover border border-amber-200 bg-white shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9px] font-black px-2 py-0.5 rounded bg-amber-100 text-amber-800 uppercase tracking-wider border border-amber-200/40">
                              {p.category}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                              <Calendar size={10} />
                              Diajukan: {new Date(p.createdAt).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              })}
                            </span>
                          </div>
                          
                          <h4 className="text-base font-black text-slate-900 mt-1">{p.name}</h4>
                          <p className="text-xs text-slate-500 font-semibold mt-0.5">
                            Inovator: <span className="text-slate-800 font-bold">{p.makerName}</span> ({p.makerMajor})
                          </p>
                          <p className="text-xs text-slate-500 font-semibold mt-0.5">
                            Asal Pendanaan: <span className="text-slate-700 font-bold">{p.fundingSource || "Mandiri"}</span> | Kegiatan: {p.origin}
                          </p>
                          
                          <div className="text-xs text-emerald-600 font-black mt-2 flex items-center gap-2">
                            <span>Harga Jual: {formatRupiah(p.price)}</span>
                            <span className="text-slate-300">|</span>
                            {p.badge && p.badge !== "none" ? (
                              <span className="text-amber-600 flex items-center gap-1 font-bold">
                                <Award size={12} /> Badge: {p.badge}
                              </span>
                            ) : (
                              <span className="text-slate-400 font-medium">Tanpa Penghargaan</span>
                            )}
                          </div>
                          
                          <div className="mt-3 bg-white p-3 rounded-xl border border-amber-100 text-xs text-slate-600 line-clamp-2 italic">
                            "{p.description}"
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center">
                        <button
                          onClick={() => onSelectProduct(p)}
                          className="p-2.5 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                          title="Pratinjau detail lengkap produk"
                        >
                          <Eye size={14} />
                          <span>Review</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirmingApproveId === p.id) {
                              onUpdateProduct({
                                ...p,
                                status: "Ready Stock"
                              });
                              setConfirmingApproveId(null);
                            } else {
                              setConfirmingApproveId(p.id);
                              setConfirmingRejectId(null);
                            }
                          }}
                          onMouseLeave={() => setConfirmingApproveId(null)}
                          className={`px-3 py-2.5 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-xs border ${
                            confirmingApproveId === p.id
                              ? "bg-emerald-600 text-white border-emerald-700 animate-pulse scale-105"
                              : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          <CheckCircle2 size={12} />
                          <span>{confirmingApproveId === p.id ? "Yakin Setujui?" : "Terbitkan Produk"}</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirmingRejectId === p.id) {
                              onDeleteProduct(p.id);
                              setConfirmingRejectId(null);
                            } else {
                              setConfirmingRejectId(p.id);
                              setConfirmingApproveId(null);
                            }
                          }}
                          onMouseLeave={() => setConfirmingRejectId(null)}
                          className={`px-3 py-2.5 font-extrabold text-xs rounded-xl transition-all cursor-pointer border ${
                            confirmingRejectId === p.id
                              ? "bg-rose-600 text-white border-rose-700 animate-pulse scale-105"
                              : "bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200"
                          }`}
                        >
                          <Trash2 size={12} />
                          <span>{confirmingRejectId === p.id ? "Yakin Tolak?" : "Tolak Pengajuan"}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PANEL 2: GLOBAL TRANSACTION / ORDER TRACKER */}
          {activeSubTab === "orders" && (
            <div id="panel-orders" className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Pelacakan Transaksi & Pembelian</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Membantu mahasiswa seller memantau & memproses pesanan yang masuk</p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
                    Baru: {orders.filter(o => o.status === "Tertunda").length}
                  </span>
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                    Proses: {orders.filter(o => o.status === "Diproses").length}
                  </span>
                  <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-100">
                    Kirim: {orders.filter(o => o.status === "Dikirim").length}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    Selesai: {orders.filter(o => o.status === "Selesai").length}
                  </span>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <span className="text-3xl">🛒</span>
                  <p className="text-sm font-bold text-slate-800 mt-2">Tidak Ada Transaksi Ditemukan</p>
                  <p className="text-xs text-slate-400 mt-1">Belum ada pesanan dari pembeli atau parameter pencarian Anda tidak cocok.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-slate-150 rounded-2xl p-5 bg-slate-50/10 hover:bg-slate-50/35 transition-all space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-slate-900 bg-slate-200 px-2.5 py-0.5 rounded-md font-mono">
                              ID: {order.id}
                            </span>
                            <span className="text-xs text-slate-400 font-semibold">
                              {new Date(order.createdAt).toLocaleString("id-ID")}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-semibold">
                            Metode Pembayaran: <span className="text-emerald-700 font-bold uppercase">{order.paymentMethod}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase border tracking-wider ${
                            order.status === "Selesai"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : order.status === "Dikirim"
                              ? "bg-sky-100 text-sky-800 border-sky-200"
                              : order.status === "Diproses"
                              ? "bg-amber-100 text-amber-800 border-amber-200"
                              : "bg-rose-100 text-rose-800 border-rose-200 animate-pulse"
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>

                      {/* Items details */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Produk yang Dibeli:</span>
                        <div className="bg-white rounded-xl p-3 border border-slate-100 space-y-2">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-slate-600 font-semibold">
                              <span>
                                {it.productName} <span className="text-emerald-600 font-bold">x {it.quantity}</span>
                              </span>
                              <span>{formatRupiah(it.price * it.quantity)}</span>
                            </div>
                          ))}
                          <div className="border-t border-slate-100 pt-2 flex justify-between font-black text-xs text-slate-900">
                            <span>Total Pembayaran:</span>
                            <span className="text-emerald-700 text-sm">{formatRupiah(order.totalAmount)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Buyer Details */}
                      <div className="grid sm:grid-cols-2 gap-4 bg-white/50 p-3 rounded-xl border border-slate-150 text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Nama Penerima / Pembeli:</span>
                          <span className="text-slate-800 font-bold flex items-center gap-1">
                            <User size={12} className="text-slate-400" />
                            {order.customerName}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Kontak WhatsApp / Telpon:</span>
                          <span className="text-slate-800 font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md inline-block">
                            {order.customerPhone}
                          </span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Alamat Pengiriman:</span>
                          <span className="text-slate-700 font-semibold flex items-start gap-1">
                            <MapPin size={12} className="text-slate-400 mt-0.5 shrink-0" />
                            {order.customerAddress}
                          </span>
                        </div>
                      </div>

                      {/* Admin action controls */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-2">
                        <span className="text-[10px] text-slate-400 font-bold italic">
                          *Aksi admin menyinkronkan status untuk kemudahan kurir & seller
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          {order.status === "Tertunda" && (
                            <button
                              onClick={() => onUpdateOrder({ ...order, status: "Diproses" })}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-150 rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Proses Pesanan
                            </button>
                          )}
                          {order.status === "Diproses" && (
                            <button
                              onClick={() => onUpdateOrder({ ...order, status: "Dikirim" })}
                              className="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-150 rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Kirim Pesanan
                            </button>
                          )}
                          {order.status === "Dikirim" && (
                            <button
                              onClick={() => onUpdateOrder({ ...order, status: "Selesai" })}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700/10 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                            >
                              <Check size={12} />
                              Selesaikan Pesanan
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm(`Batalkan dan hapus transaksi ID ${order.id} dari sistem?`)) {
                                onDeleteOrder(order.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Batalkan / Hapus Pesanan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PANEL 3: DIREKTORI INOVATOR */}
          {activeSubTab === "sellers" && (
            <div id="panel-sellers" className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Direktori Inovator Kewirausahaan UTU</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Daftar mahasiswa yang terdaftar mempublikasikan produk unggulan</p>
                </div>
                <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
                  Total: {studentSellers.length} Mitra
                </span>
              </div>

              {studentSellers.length === 0 ? (
                <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-sm font-bold text-slate-800">Tidak ada mitra inovator</p>
                  <p className="text-xs text-slate-400 mt-1">Daftarkan produk mahasiswa agar muncul dalam direktori penemu.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {studentSellers
                    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.major.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((seller, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-200 rounded-2xl p-5 hover:border-emerald-500/40 hover:shadow-md transition-all bg-slate-50/30 flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-extrabold uppercase text-sm shrink-0">
                              {seller.name.substring(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-sm font-black text-slate-950 truncate">{seller.name}</h4>
                              <p className="text-[11px] text-slate-500 font-semibold truncate leading-tight">
                                {seller.major}
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-2 text-center text-xs">
                            <div className="bg-white p-2 rounded-xl border border-slate-100">
                              <span className="text-[9px] text-slate-400 font-extrabold uppercase block leading-none">Produk</span>
                              <span className="text-sm font-black text-slate-800 block mt-1">{seller.productsCount} Karya</span>
                            </div>
                            <div className="bg-white p-2 rounded-xl border border-slate-100">
                              <span className="text-[9px] text-slate-400 font-extrabold uppercase block leading-none">Total Views</span>
                              <span className="text-sm font-black text-slate-800 block mt-1">{seller.totalViews} kali</span>
                            </div>
                          </div>

                          {seller.awards.length > 0 && (
                            <div className="bg-amber-50/40 p-2.5 rounded-xl border border-amber-100 text-[11px] font-semibold text-amber-800 flex items-start gap-1">
                              <Award size={14} className="shrink-0 mt-0.5 text-amber-500" />
                              <div>
                                <span className="font-extrabold block mb-0.5 text-[9px] uppercase tracking-wider text-amber-600">Sertifikasi / Prestasi:</span>
                                {seller.awards.join(", ")}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-slate-100 pt-3 mt-4 text-center text-[10px] font-bold text-slate-400">
                          Program Pembinaan Inkubator Bisnis UTU
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* PANEL 4: G-FORM COLLABORATION RESPONSES */}
          {activeSubTab === "collab" && (
            <div id="panel-collab" className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Tanggapan Kemitraan G-Form</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Peminat sinergi yang mengisi form di "Sinergi & Kemitraan Network"</p>
                </div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Total: {filteredCollaborations.length} Masuk
                </span>
              </div>

              {filteredCollaborations.length === 0 ? (
                <div className="text-center py-16 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <Inbox className="mx-auto text-slate-300 animate-bounce" size={32} />
                  <p className="text-sm font-bold text-slate-800 mt-2">Belum ada tanggapan kemitraan</p>
                  <p className="text-xs text-slate-400 mt-1">Formulir pendaftaran kemitraan di SeaGrow Synergy Network belum terisi.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredCollaborations.map((collab) => (
                    <div
                      key={collab.id}
                      className="border border-slate-150 rounded-2xl p-5 bg-slate-50/30 hover:bg-slate-50/60 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border uppercase tracking-widest ${getRoleBadgeColor(collab.role)}`}>
                              {getRoleLabel(collab.role)}
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 shrink-0">
                            <Calendar size={10} />
                            {new Date(collab.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                            <User size={14} className="text-slate-400" />
                            {collab.name}
                          </h4>
                          {collab.org && (
                            <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5 mt-0.5">
                              <Building2 size={12} className="text-slate-400" />
                              {collab.org}
                            </p>
                          )}
                        </div>

                        <div className="bg-white rounded-xl p-3 border border-slate-100 text-xs font-semibold text-slate-500">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Opsi Sinergi Dipilih:</span>
                          <span className="text-slate-800 font-extrabold">{collab.optionLabel}</span>
                        </div>

                        <div className="text-xs text-slate-600 bg-emerald-50/20 border border-emerald-100/30 rounded-xl p-3.5 italic leading-relaxed">
                          "{collab.message}"
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                        <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">
                          WA: {collab.contact}
                        </div>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus tanggapan kemitraan dari ${collab.name}?`)) {
                              onDeleteCollaboration(collab.id);
                            }
                          }}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus tanggapan"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PANEL 5: G-FORM CONTACT RESPONSES */}
          {activeSubTab === "contact" && (
            <div id="panel-contact" className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Tanggapan Hubungi Kami</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Pesan pengunjung dari halaman form Kontak</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
                    Total: {contacts.length} Masuk
                  </span>
                  <button
                    onClick={() => handleExportGForm("contact")}
                    className="p-2 text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-150 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="Unduh data sebagai CSV"
                  >
                    <Download size={14} />
                    <span>Unduh CSV</span>
                  </button>
                </div>
              </div>

              {contacts.length === 0 ? (
                <div className="text-center py-16 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <Inbox className="mx-auto text-slate-300" size={32} />
                  <p className="text-sm font-bold text-slate-800 mt-2">Belum ada pesan kontak</p>
                  <p className="text-xs text-slate-400 mt-1">Formulir kontak pada menu "Hubungi Kami" belum terisi.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {contacts.map((msg) => (
                    <div
                      key={msg.id}
                      className="border border-slate-150 rounded-2xl p-5 bg-slate-50/30 hover:bg-slate-50/50 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                            <User size={14} className="text-slate-400" />
                            {msg.name}
                          </h4>
                          <span className="text-slate-300">|</span>
                          <a
                            href={`mailto:${msg.email}`}
                            className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-1.5"
                          >
                            <Mail size={12} className="text-slate-400" />
                            {msg.email}
                          </a>
                        </div>
                        <div className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                          <Calendar size={10} />
                          Diterima pada: {new Date(msg.createdAt).toLocaleString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </div>
                        <p className="text-xs text-slate-700 bg-white border border-slate-100/80 rounded-xl p-4 italic leading-relaxed font-medium">
                          "{msg.message}"
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          if (confirm(`Hapus pesan dari ${msg.name}?`)) {
                            onDeleteContact(msg.id);
                          }
                        }}
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors self-end sm:self-start cursor-pointer border border-transparent hover:border-rose-100"
                        title="Hapus pesan"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PANEL 6: GLOBAL ANNOUNCEMENT SETTINGS */}
          {activeSubTab === "announcements" && (
            <div id="panel-announcements" className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Pusat Publikasi Pengumuman Global</h3>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Publikasikan pesan penting untuk dilihat oleh seluruh penjual & pembeli di website</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4 max-w-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700 uppercase tracking-wider block">Status Pengumuman</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localShowAnnounce}
                      onChange={(e) => setLocalShowAnnounce(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    <span className="ml-3 text-xs font-bold text-slate-600 uppercase">
                      {localShowAnnounce ? "Tampilkan" : "Sembunyikan"}
                    </span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                    Isi Pengumuman (Teks berjalan / statis):
                  </label>
                  <textarea
                    rows={3}
                    value={localAnnouncement}
                    onChange={(e) => setLocalAnnouncement(e.target.value)}
                    placeholder="Contoh: PENGUMUMAN UTU: Batas pendaftaran program pendanaan Inkubator Bisnis SeaGrow diperpanjang sampai akhir bulan ini!"
                    className="w-full p-3.5 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none font-semibold text-slate-800 bg-white"
                  />
                  <span className="text-[10px] text-slate-400 block font-medium">
                    *Teks pengumuman di atas akan muncul di bilah berwarna kuning oranye di bagian paling atas halaman.
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleSaveAnnouncement}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer border border-emerald-700/10"
                  >
                    {isAnnouncementSaved ? (
                      <>
                        <Check size={14} />
                        <span>Tersimpan!</span>
                      </>
                    ) : (
                      <span>Terapkan Pengumuman Global</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Live Preview Block */}
              <div className="bg-amber-50 rounded-2xl p-5 border border-amber-150 space-y-3">
                <span className="text-[10px] text-amber-800 font-extrabold uppercase tracking-widest block">Pratinjau Live:</span>
                {localShowAnnounce && localAnnouncement ? (
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs py-2 px-4 rounded-xl text-center flex items-center justify-center gap-2">
                    <span className="bg-amber-950 text-white text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 font-extrabold">INFO UTU</span>
                    <span>{localAnnouncement}</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic">Pengumuman saat ini tidak diaktifkan.</span>
                )}
              </div>

              {/* SECTION: GLOBAL QRIS BARCODE SETTINGS */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4 max-w-2xl">
                <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                  <QrCode className="text-emerald-600 animate-pulse" size={20} />
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm tracking-tight">Atur Barcode QRIS Pembayaran Toko</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Perbarui barcode QRIS utama SeaGrow untuk menerima transfer dana dari pembeli</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Unggah File Gambar QRIS Baru:
                      </label>
                      <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500/50 rounded-xl p-4 transition-all bg-white relative flex flex-col items-center justify-center text-center group cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQrisFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Upload className="text-slate-400 group-hover:text-emerald-500 transition-colors mb-2" size={20} />
                        <span className="text-xs font-extrabold text-slate-700 block">Pilih Gambar QRIS</span>
                        <span className="text-[10px] text-slate-400 font-medium mt-0.5">PNG, JPG, JPEG (Max 10MB)</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium">
                        *Gambar akan dikompres & dioptimalkan secara otomatis agar performa website tetap super kencang.
                      </p>
                    </div>

                    <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-slate-200"></div>
                      <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-black uppercase tracking-widest">ATAU</span>
                      <div className="flex-grow border-t border-slate-200"></div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                        Tautkan URL Gambar QRIS:
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Masukkan tautan URL gambar QRIS..."
                          value={localQrisUrl}
                          onChange={(e) => setLocalQrisUrl(e.target.value)}
                          className="flex-1 px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        />
                        <button
                          onClick={() => handleSaveQrisUrl(localQrisUrl)}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 border border-slate-200/80 flex flex-col items-center justify-center text-center space-y-3">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Pratinjau QRIS Aktif</span>
                    
                    <div className="w-40 h-40 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center p-2 relative overflow-hidden group">
                      <img
                        src={settings.qrisBarcodeUrl || "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://seagrow.id/qris-pembayaran-utu"}
                        alt="QRIS Active Preview"
                        className="w-full h-full object-contain transition-transform group-hover:scale-105"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://seagrow.id/qris-pembayaran-utu";
                        }}
                      />
                    </div>

                    {settings.qrisBarcodeUrl ? (
                      <button
                        onClick={() => handleSaveQrisUrl("")}
                        className="text-[10px] font-extrabold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                      >
                        Reset ke QRIS Default
                      </button>
                    ) : (
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">QRIS Default Aktif</span>
                    )}
                  </div>
                </div>

                {isQrisSaved && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-bold text-center animate-fade-in">
                    ✓ Barcode QRIS berhasil diperbarui! Seluruh sistem pembayaran kini terhubung ke barcode baru ini.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
