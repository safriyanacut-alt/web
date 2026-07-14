import React from "react";
import {
  TrendingUp,
  Package,
  Clock,
  CheckCircle2,
  PhoneCall,
  MapPin,
  MessageSquareCode,
  Sliders,
  DollarSign,
  AlertCircle,
  Award,
  ChevronRight,
  Eye,
  RefreshCw,
  Trash2
} from "lucide-react";
import { Product, Order } from "../types";
import { formatRupiah } from "../utils/productUtils";

interface DashboardProps {
  products: Product[];
  orders: Order[];
  onUpdateProduct: (prod: Product) => void;
  onUpdateOrder: (updatedOrder: Order) => void;
  onDeleteOrder: (id: string) => void;
  onDeleteProduct: (id: string) => void;
  isEditable: boolean;
  onSelectProduct: (prod: Product) => void;
  onOpenSubmitForm: () => void;
}

export default function Dashboard({
  products,
  orders,
  onUpdateProduct,
  onUpdateOrder,
  onDeleteOrder,
  onDeleteProduct,
  isEditable,
  onSelectProduct,
  onOpenSubmitForm
}: DashboardProps) {
  const [confirmingOrderId, setConfirmingOrderId] = React.useState<string | null>(null);
  const [confirmingProductId, setConfirmingProductId] = React.useState<string | null>(null);
  const [confirmingApproveId, setConfirmingApproveId] = React.useState<string | null>(null);
  const [confirmingRejectId, setConfirmingRejectId] = React.useState<string | null>(null);
  
  // Calculations
  const pendingProducts = products.filter((p) => p.status === "Pending");
  const approvedProducts = products.filter((p) => p.status !== "Pending");

  const activeProducts = products.filter((p) => p.status === "Ready Stock").length;
  const preOrderProducts = products.filter((p) => p.status === "Pre-Order").length;
  const pendingOrders = orders.filter((o) => o.status === "Tertunda").length;
  
  const totalRevenue = orders
    .filter((o) => o.status === "Selesai")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const potentialRevenue = orders
    .filter((o) => o.status === "Tertunda" || o.status === "Diproses" || o.status === "Dikirim")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleStatusToggle = (product: Product) => {
    const nextStatus = product.status === "Ready Stock" ? "Pre-Order" : "Ready Stock";
    onUpdateProduct({
      ...product,
      status: nextStatus
    });
  };

  const handleOrderStepChange = (order: Order) => {
    let nextStatus: "Tertunda" | "Diproses" | "Dikirim" | "Selesai" = "Tertunda";
    if (order.status === "Tertunda") nextStatus = "Diproses";
    else if (order.status === "Diproses") nextStatus = "Dikirim";
    else if (order.status === "Dikirim") nextStatus = "Selesai";
    else nextStatus = "Tertunda";

    onUpdateOrder({
      ...order,
      status: nextStatus
    });
  };

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Title */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 border-b border-slate-200/60 pb-6">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Seller Dashboard</span>
              <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full uppercase tracking-wider">
                Mahasiswa UTU
              </span>
            </h2>
            <p className="text-slate-500 mt-1 text-xs sm:text-sm font-medium">
              Panel kendali mandiri bagi mahasiswa pelaku usaha untuk mengelola produk dan melacak pesanan masuk dari pembeli.
            </p>
          </div>

          <button
            onClick={onOpenSubmitForm}
            className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all transform active:scale-95 flex items-center gap-2"
          >
            <Package size={14} /> Daftarkan Karya Baru
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mb-8">
          {/* Active Products */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
              <Package size={22} />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Produk Aktif</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{activeProducts}</span>
              <span className="text-[9px] text-slate-400 block font-medium mt-0.5">Ready di katalog</span>
            </div>
          </div>

          {/* Pre-Orders */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-sky-100 text-sky-800 rounded-2xl">
              <Clock size={22} />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Pre-Order</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{preOrderProducts}</span>
              <span className="text-[9px] text-slate-400 block font-medium mt-0.5">Menunggu kuota</span>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-800 rounded-2xl">
              <TrendingUp size={22} className={pendingProducts.length > 0 ? "animate-bounce" : ""} />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Review Produk</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{pendingProducts.length}</span>
              <span className="text-[9px] text-slate-400 block font-medium mt-0.5">Butuh persetujuan</span>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-800 rounded-2xl">
              <AlertCircle size={22} className="animate-pulse" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Order Tertunda</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{pendingOrders}</span>
              <span className="text-[9px] text-slate-400 block font-medium mt-0.5">Butuh konfirmasi</span>
            </div>
          </div>

          {/* Completed Revenue */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-100 flex items-center gap-4 col-span-2 lg:col-span-1">
            <div className="p-3 bg-teal-50 text-teal-800 rounded-2xl border border-teal-100">
              <DollarSign size={22} />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">Omzet Selesai</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{formatRupiah(totalRevenue)}</span>
              <span className="text-[9px] text-slate-400 block font-medium mt-0.5">Simulasi lunas</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* LEFT SUB-COLUMN: Transaction / Order Management (4 Tables - Live Integration) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Helper local function to render each status table */}
            {(() => {
              const renderOrderListByStatus = (
                status: "Tertunda" | "Diproses" | "Dikirim" | "Selesai",
                title: string,
                subtitle: string,
                badgeColor: string,
                badgeBg: string,
                emoji: string,
                actionButtonText: string | null
              ) => {
                const filteredOrders = orders.filter((o) => o.status === status);
                return (
                  <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-2">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-lg tracking-tight flex items-center gap-2">
                          <span className="text-xl">{emoji}</span>
                          <span>{title}</span>
                        </h3>
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">{subtitle}</p>
                      </div>
                      <span className={`text-xs font-extrabold ${badgeColor} ${badgeBg} px-3 py-1 rounded-full border`}>
                        {filteredOrders.length} Pesanan
                      </span>
                    </div>

                    {filteredOrders.length === 0 ? (
                      <div className="text-center py-10 text-slate-400">
                        <p className="text-xs font-semibold text-slate-500">Tidak ada pesanan di tahap ini</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredOrders.map((order) => (
                          <div
                            key={order.id}
                            className="border border-slate-150 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-2">
                              <div>
                                <span className="text-xs font-black text-slate-800 block sm:inline">{order.customerName}</span>
                                <span className="text-[10px] text-slate-400 font-semibold block sm:inline sm:ml-2">
                                  {new Date(order.createdAt).toLocaleDateString("id-ID")}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {/* Clickable Badge to progress */}
                                <span
                                  onClick={() => handleOrderStepChange(order)}
                                  className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full cursor-pointer shadow-xs border transition-all ${
                                    order.status === "Selesai"
                                      ? "bg-emerald-500 text-white border-emerald-600"
                                      : order.status === "Dikirim"
                                      ? "bg-sky-500 text-white border-sky-600"
                                      : order.status === "Diproses"
                                      ? "bg-amber-500 text-white border-amber-600"
                                      : "bg-rose-500 text-white border-rose-600 animate-pulse"
                                  }`}
                                  title="Klik untuk lanjut ke tahap berikutnya"
                                >
                                  Status: {order.status}
                                </span>
                                
                                <button
                                  onClick={() => {
                                    if (confirmingOrderId === order.id) {
                                      onDeleteOrder(order.id);
                                      setConfirmingOrderId(null);
                                    } else {
                                      setConfirmingOrderId(order.id);
                                    }
                                  }}
                                  onMouseLeave={() => setConfirmingOrderId(null)}
                                  className={`p-1 rounded transition-all text-xs font-black ${
                                    confirmingOrderId === order.id
                                      ? "text-rose-600 font-extrabold animate-pulse"
                                      : "text-slate-400 hover:text-rose-600"
                                  }`}
                                  title={confirmingOrderId === order.id ? "Klik lagi untuk menghapus" : "Hapus"}
                                >
                                  {confirmingOrderId === order.id ? "Yakin?" : <Trash2 size={14} />}
                                </button>
                              </div>
                            </div>

                            {/* Purchased products info */}
                            <div className="space-y-1">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs text-slate-700">
                                  <span className="font-semibold">{item.productName} <span className="text-slate-400 font-normal">x{item.quantity}</span></span>
                                  <span className="font-bold text-slate-900">{formatRupiah(item.price * item.quantity)}</span>
                                </div>
                              ))}
                            </div>

                            {/* Shipping info */}
                            <div className="bg-white border border-slate-100 rounded-xl p-3 text-xs text-slate-600 space-y-1.5 shadow-sm">
                              <div className="flex items-center gap-2">
                                <PhoneCall size={12} className="text-emerald-500" />
                                <a href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-black hover:underline">
                                  {order.customerPhone} (Hubungi via WA)
                                </a>
                              </div>
                              <div className="flex items-start gap-2">
                                <MapPin size={12} className="text-rose-500 mt-0.5 flex-shrink-0" />
                                <span className="font-semibold leading-relaxed text-slate-500">{order.customerAddress}</span>
                              </div>
                              <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                                  <span>Metode:</span>
                                  <span className="text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded">
                                    {order.paymentMethod}
                                  </span>
                                </div>
                                {actionButtonText && (
                                  <button
                                    onClick={() => handleOrderStepChange(order)}
                                    className="text-[10px] font-extrabold text-white bg-slate-900 hover:bg-slate-800 px-3 py-1 rounded-xl transition-all shadow-sm"
                                  >
                                    {actionButtonText} →
                                  </button>
                                )}
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              };

              return (
                <div className="space-y-6">
                  {/* Table 1: Pesanan Baru */}
                  {renderOrderListByStatus(
                    "Tertunda",
                    "Pesanan Baru",
                    "Pesanan masuk menunggu konfirmasi Anda",
                    "text-rose-700 border-rose-100",
                    "bg-rose-50",
                    "📥",
                    "Mulai Proses"
                  )}

                  {/* Table 2: Sedang Diproses */}
                  {renderOrderListByStatus(
                    "Diproses",
                    "Sedang Diproses",
                    "Pesanan dalam tahap pembuatan atau penyiapan",
                    "text-amber-700 border-amber-100",
                    "bg-amber-50",
                    "⚙️",
                    "Kirim Pesanan"
                  )}

                  {/* Table 3: Dalam Pengiriman */}
                  {renderOrderListByStatus(
                    "Dikirim",
                    "Dalam Pengiriman",
                    "Pesanan sedang dikirim ke alamat pembeli",
                    "text-sky-700 border-sky-100",
                    "bg-sky-50",
                    "🚚",
                    "Selesaikan"
                  )}

                  {/* Table 4: Riwayat Selesai */}
                  {renderOrderListByStatus(
                    "Selesai",
                    "Riwayat Selesai",
                    "Pesanan yang telah berhasil dituntaskan & lunas",
                    "text-emerald-700 border-emerald-100",
                    "bg-emerald-50",
                    "✅",
                    null
                  )}
                </div>
              );
            })()}
          </div>

          {/* RIGHT SUB-COLUMN: Products Management */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-100">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Katalog Saya</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Toggle Ready vs Pre-Order</p>
                </div>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  {approvedProducts.length} Items
                </span>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {approvedProducts.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                    <span className="text-xl">📦</span>
                    <p className="text-xs font-bold text-slate-650 mt-2">Katalog Kosong</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Belum ada produk aktif yang terbit di marketplace.</p>
                  </div>
                ) : (
                  approvedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3.5 p-3 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-md transition-all group"
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                          {p.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-semibold truncate">
                          Oleh: {p.makerName}
                        </p>
                        
                        {/* Active Status Swapper */}
                        <button
                          onClick={() => handleStatusToggle(p)}
                          className={`text-[9px] font-black px-2 py-0.5 rounded-full mt-1.5 uppercase tracking-wide border inline-block transition-all ${
                            p.status === "Ready Stock"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200"
                              : "bg-sky-100 text-sky-800 border-sky-200 hover:bg-sky-200"
                          }`}
                          title="Klik untuk mengubah status produk"
                        >
                          {p.status}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => onSelectProduct(p)}
                          className="p-2 text-slate-400 hover:text-slate-850 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
                          title="Lihat & Edit Detail"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          onClick={() => {
                            if (confirmingProductId === p.id) {
                              onDeleteProduct(p.id);
                              setConfirmingProductId(null);
                            } else {
                              setConfirmingProductId(p.id);
                            }
                          }}
                          onMouseLeave={() => setConfirmingProductId(null)}
                          className={`p-2 transition-all cursor-pointer rounded-xl border text-xs font-black ${
                            confirmingProductId === p.id
                              ? "bg-rose-600 text-white border-rose-700 animate-pulse scale-105"
                              : "text-rose-500 hover:text-white hover:bg-rose-500 bg-white border-rose-100 hover:border-rose-500"
                          }`}
                          title={confirmingProductId === p.id ? "Klik lagi untuk menghapus" : "Hapus Produk"}
                        >
                          {confirmingProductId === p.id ? "Yakin?" : <Trash2 size={14} />}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
