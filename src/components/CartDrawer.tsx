import React, { useState } from "react";
import { X, Trash2, ShoppingBag, ArrowRight, CheckCircle2, ShieldCheck, QrCode } from "lucide-react";
import { CartItem, Order, OrderItem, HomepageSettings } from "../types";
import { formatRupiah } from "../utils/productUtils";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onAddOrder: (order: Order) => void;
  settings: HomepageSettings;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onAddOrder,
  settings
}: CartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "form" | "qris_simulate" | "success">("cart");
  
  // Checkout Form States
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isUTUArea, setIsUTUArea] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "COD">("COD");

  // QRIS Simulation States
  const [qrisPaid, setQrisPaid] = useState(false);

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address) {
      alert("Silakan lengkapi semua kolom form!");
      return;
    }

    if (paymentMethod === "QRIS") {
      setCheckoutStep("qris_simulate");
    } else {
      processOrder();
    }
  };

  const processOrder = () => {
    // Generate order item list
    const orderItems: OrderItem[] = cartItems.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    }));

    const newOrder: Order = {
      id: "ord-" + Math.floor(Math.random() * 100000),
      customerName: name,
      customerPhone: phone,
      customerAddress: isUTUArea ? `Kampus UTU Meulaboh - ${address}` : address,
      paymentMethod,
      items: orderItems,
      totalAmount,
      status: "Tertunda",
      createdAt: new Date().toISOString()
    };

    onAddOrder(newOrder);
    setCheckoutStep("success");
    onClearCart();
  };

  const handleSimulateQrisSuccess = () => {
    setQrisPaid(true);
    setTimeout(() => {
      processOrder();
      // reset states
      setQrisPaid(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        
        {/* Background slide backdrop */}
        <div
          className="absolute inset-0 bg-slate-900/75 transition-opacity"
          aria-hidden="true"
          onClick={onClose}
        />

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-md transform transition-all duration-300">
            <div className="flex h-full flex-col bg-white shadow-2xl border-l border-slate-100">
              
              {/* Drawer Header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                    <ShoppingBag size={18} />
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900" id="slide-over-title">
                    {checkoutStep === "cart" && "Keranjang Belanja"}
                    {checkoutStep === "form" && "Informasi Checkout"}
                    {checkoutStep === "qris_simulate" && "Simulasi Pembayaran QRIS"}
                    {checkoutStep === "success" && "Pesanan Diterima!"}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-full p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-all cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Content Area */}
              <div className="flex-1 overflow-y-auto p-6">
                
                {/* STEP 1: CART LIST */}
                {checkoutStep === "cart" && (
                  <>
                    {cartItems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                        {/* Elegant Custom Vector Theme Illustration */}
                        <div className="relative w-36 h-36 mb-6 flex items-center justify-center bg-emerald-50/50 rounded-full border border-emerald-100/40">
                          {/* Pulsing decorative background glow */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-100/30 to-sky-100/30 rounded-full animate-pulse" />
                          
                          <svg viewBox="0 0 100 100" className="w-24 h-24 relative z-10 drop-shadow-md">
                            {/* Shopping Bag base */}
                            <path
                              d="M 25,40 L 75,40 L 70,85 A 5,5 0 0,1 65,90 L 35,90 A 5,5 0 0,1 30,85 Z"
                              fill="#059669"
                              opacity="0.85"
                            />
                            {/* Inner Accent */}
                            <path
                              d="M 30,45 L 70,45 L 67,78 A 3,3 0 0,1 64,81 L 36,81 A 3,3 0 0,1 33,78 Z"
                              fill="#10B981"
                              opacity="0.9"
                            />
                            {/* Bag Handles */}
                            <path
                              d="M 38,40 C 38,20 62,20 62,40"
                              fill="none"
                              stroke="#047857"
                              strokeWidth="5"
                              strokeLinecap="round"
                            />
                            {/* Sea Sprout growing from the bag representing SeaGrow theme */}
                            <path
                              d="M 50,55 Q 40,45 50,35 Q 60,45 50,55"
                              fill="#34D399"
                            />
                            <path
                              d="M 50,55 L 50,38"
                              stroke="#047857"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                            {/* Floating decorative bubbles/sparkles */}
                            <circle cx="20" cy="30" r="3" fill="#38BDF8" className="animate-bounce" />
                            <circle cx="82" cy="50" r="4" fill="#6EE7B7" />
                            <polygon points="75,25 78,28 75,31 72,28" fill="#FBBF24" />
                          </svg>
                        </div>

                        <h3 className="text-slate-800 font-extrabold text-base tracking-tight">
                          Keranjang Belanja Anda Kosong
                        </h3>
                        <p className="text-slate-400 text-xs mt-2 px-4 leading-relaxed font-semibold">
                          Belum ada karya inovasi agro-marine mahasiswa Universitas Teuku Umar pilihan Anda di sini. Mari dukung karya kreatif mereka!
                        </p>
                        
                        <button
                          onClick={onClose}
                          className="mt-8 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-200/50 hover:shadow-emerald-300/60 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-emerald-700/10"
                        >
                          <span>Lanjut Jelajahi Produk</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cartItems.map((item) => (
                          <div
                            key={item.product.id}
                            className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-xl p-4 shadow-xs relative"
                          >
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                            />
                            
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-extrabold text-slate-900 truncate">
                                {item.product.name}
                              </h4>
                              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                                {item.product.category}
                              </p>
                              <p className="text-sm font-black text-slate-900 mt-1 font-poppins">
                                {formatRupiah(item.product.price)}
                              </p>
                            </div>

                            {/* Quantity Editor */}
                            <div className="flex flex-col items-end gap-2">
                              <button
                                onClick={() => onRemoveItem(item.product.id)}
                                className="text-slate-400 hover:text-rose-500 p-1.5 rounded-full transition-all"
                                title="Hapus dari keranjang"
                              >
                                <Trash2 size={15} />
                              </button>

                              <div className="flex items-center gap-1 border border-slate-200 rounded-lg bg-white p-1">
                                <button
                                  onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                                  className="w-5 h-5 flex items-center justify-center font-bold text-xs hover:bg-slate-100 rounded text-slate-600"
                                >
                                  -
                                </button>
                                <span className="text-xs font-extrabold px-1.5 font-poppins">{item.quantity}</span>
                                <button
                                  onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                  className="w-5 h-5 flex items-center justify-center font-bold text-xs hover:bg-slate-100 rounded text-slate-600"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* STEP 2: CHECKOUT FORM */}
                {checkoutStep === "form" && (
                  <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                      Pengiriman Lokal (UTU-Meulaboh)
                    </h3>

                    {/* Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Lengkap Pemesan"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                      />
                    </div>

                    {/* WhatsApp */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">Nomor WhatsApp</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                      />
                    </div>

                    {/* UTU Area Switcher */}
                    <div className="flex items-center gap-2 py-1 bg-emerald-50/50 rounded-xl px-3 border border-emerald-100/50">
                      <input
                        type="checkbox"
                        id="utu-area"
                        checked={isUTUArea}
                        onChange={(e) => setIsUTUArea(e.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <label htmlFor="utu-area" className="text-xs font-bold text-slate-700 cursor-pointer">
                        Area Universitas Teuku Umar (Meulaboh)
                      </label>
                    </div>

                    {/* Address Detail */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">
                        {isUTUArea ? "Detail Lokasi Kampus UTU (Gedung/Fakultas/Kamar Kos)" : "Alamat Lengkap Pengiriman"}
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={isUTUArea ? "Contoh: Fakultas Pertanian, Lab Agroteknologi Lantai 2" : "Alamat lengkap Anda di area Meulaboh"}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold resize-none"
                      />
                    </div>

                    {/* Payment Method Selector */}
                    <div className="flex flex-col gap-2 pt-2">
                      <label className="text-xs font-bold text-slate-700">Metode Pembayaran</label>
                      <div className="grid grid-cols-2 gap-3">
                        {/* COD */}
                        <div
                          onClick={() => setPaymentMethod("COD")}
                          className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                            paymentMethod === "COD"
                              ? "border-2 border-emerald-600 bg-emerald-50/50"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <span className="text-base">🤝</span>
                          <span className="text-xs font-extrabold text-slate-800 mt-1">COD Lokal</span>
                          <span className="text-[9px] text-slate-400 font-medium">Lokal UTU-Meulaboh</span>
                        </div>

                        {/* QRIS */}
                        <div
                          onClick={() => setPaymentMethod("QRIS")}
                          className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                            paymentMethod === "QRIS"
                              ? "border-2 border-emerald-600 bg-emerald-50/50"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <span className="text-base">💳</span>
                          <span className="text-xs font-extrabold text-slate-800 mt-1">QRIS Digital</span>
                          <span className="text-[9px] text-slate-400 font-medium">Simulasi Prototipe</span>
                        </div>
                      </div>
                    </div>
                  </form>
                )}

                {/* STEP 3: QRIS WORKFLOW */}
                {checkoutStep === "qris_simulate" && (
                  <div className="flex flex-col items-center text-center space-y-6 py-4">
                    <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl max-w-xs shadow-sm flex flex-col items-center">
                      <span className="text-xs font-extrabold text-slate-400 tracking-wide uppercase mb-2">QRIS SEAGROW UTU</span>
                      
                      {/* Realistic QR Code Image from Admin settings */}
                      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-md relative w-48 h-48 flex items-center justify-center overflow-hidden group">
                        <img
                          src={settings.qrisBarcodeUrl || "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://seagrow.id/qris-pembayaran-utu"}
                          alt="QRIS Barcode"
                          className="w-full h-full object-contain transition-all duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://seagrow.id/qris-pembayaran-utu";
                          }}
                        />
                      </div>

                      <div className="text-center mt-3">
                        <p className="text-sm font-black text-slate-900">{name}</p>
                        <p className="text-xs text-emerald-600 font-bold font-poppins">Total Pembayaran: {formatRupiah(totalAmount)}</p>
                      </div>
                    </div>

                    <div className="w-full space-y-3">
                      {qrisPaid ? (
                        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2">
                          <CheckCircle2 size={16} className="text-emerald-500" />
                          <span>Simulasi Berhasil! Memproses pesanan Anda...</span>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                            Ini adalah prototipe simulasi pembayaran digital QRIS SeaGrow. Silakan klik tombol di bawah untuk menyimulasikan transfer dana berhasil.
                          </p>
                          <button
                            onClick={handleSimulateQrisSuccess}
                            className="w-full px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-200/50 transition-all active:scale-95 cursor-pointer"
                          >
                            Simulasikan Sukses Bayar
                          </button>
                          <button
                            type="button"
                            onClick={() => setCheckoutStep("form")}
                            className="w-full px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                          >
                            Batalkan / Kembali ke Form
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: SUCCESS ACKNOWLEDGEMENT */}
                {checkoutStep === "success" && (
                  <div className="flex flex-col items-center text-center justify-center h-80 space-y-4">
                    <span className="text-5xl animate-bounce">🎉</span>
                    <h3 className="text-lg font-black text-emerald-800">Pesanan Berhasil Dikirim!</h3>
                    <p className="text-slate-500 text-xs px-6 leading-relaxed">
                      Terima kasih atas kontribusi Anda mendukung produk lokal mahasiswa Universitas Teuku Umar Meulaboh. Mahasiswa bersangkutan akan segera menghubungi Anda melalui nomor WhatsApp.
                    </p>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 w-full">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Detail Pembayaran</p>
                      <p className="text-sm font-black text-slate-800 mt-1">Metode: {paymentMethod === "COD" ? "Cash on Delivery (COD)" : "QRIS Digital (Lunas)"}</p>
                    </div>
                    <button
                      onClick={() => {
                        setCheckoutStep("cart");
                        onClose();
                      }}
                      className="mt-4 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-lg shadow-emerald-200/50 active:scale-95 cursor-pointer"
                    >
                      Kembali ke Website
                    </button>
                  </div>
                )}

              </div>

              {/* Drawer Footer Container */}
              {checkoutStep !== "success" && cartItems.length > 0 && (
                <div className="border-t border-slate-100 px-6 py-5 bg-slate-50">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-500 mb-4">
                    <span>Total Pembayaran</span>
                    <span className="text-xl font-black text-slate-900 font-poppins">{formatRupiah(totalAmount)}</span>
                  </div>

                  {checkoutStep === "cart" && (
                    <button
                      onClick={() => setCheckoutStep("form")}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-4 rounded-xl transition-all transform active:scale-95 shadow-lg shadow-emerald-200/50 cursor-pointer"
                    >
                      <span>Lanjut Isi Form Alamat</span>
                      <ArrowRight size={14} />
                    </button>
                  )}

                  {checkoutStep === "form" && (
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={handleCheckoutSubmit}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-4 rounded-xl transition-all transform active:scale-95 shadow-lg shadow-emerald-200/50 cursor-pointer"
                      >
                        {paymentMethod === "QRIS" ? "Lanjut Pembayaran QRIS" : "Kirim Pesanan COD Sekarang"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep("cart")}
                        className="w-full bg-white text-slate-500 font-bold text-xs py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
                      >
                        Kembali Ke Keranjang
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-semibold mt-4">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span>Prototipe Aman & Terverifikasi Inkubator UTU</span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
