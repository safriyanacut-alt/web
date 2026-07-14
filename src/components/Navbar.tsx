import React, { useState } from "react";
import {
  Menu,
  X,
  ShoppingCart,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Award,
  Globe,
  Settings,
  Grid,
  Info,
  Phone,
  FileText,
  Search,
  ShieldCheck,
  Mail,
  Instagram
} from "lucide-react";
import SeaGrowLogo from "./SeaGrowLogo";
import { HomepageSettings } from "../types";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  isEditable: boolean;
  setIsEditable: (editable: boolean) => void;
  onOpenSearch: () => void;
  settings?: HomepageSettings;
  onUpdateSettings?: (settings: HomepageSettings) => void;
  submitSubTab?: "form" | "kemitraan";
  setSubmitSubTab?: (subTab: "form" | "kemitraan") => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  onOpenCart,
  isEditable,
  setIsEditable,
  onOpenSearch,
  settings,
  onUpdateSettings,
  submitSubTab = "form",
  setSubmitSubTab
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "home", label: "Home", icon: Globe },
    { id: "marketplace", label: "Marketplace", icon: Grid },
    { id: "dampak", label: "Dampak Kami", icon: Sparkles },
    { id: "submit", label: "Daftar & Kemitraan", icon: Award },
    { id: "dashboard", label: "Seller Dashboard", icon: Settings },
    { id: "admin", label: "Admin CMS", icon: ShieldCheck },
    { id: "articles", label: "Artikel", icon: FileText },
    { id: "contact", label: "Kontak", icon: Phone }
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Section */}
          <div className="flex items-center">
            <div
              className="cursor-pointer active:scale-95 transition-transform"
              onClick={() => {
                if (!isEditable) {
                  setActiveTab("home");
                }
              }}
            >
              <SeaGrowLogo size={42} isEditable={isEditable} settings={settings} onUpdateSettings={onUpdateSettings} />
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm pb-1 px-1 transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "font-bold text-emerald-600 border-b-2 border-emerald-600"
                      : "font-medium text-slate-500 hover:text-emerald-600"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mode Edit Switch (Premium Wording & Style) */}
            <button
              onClick={() => setIsEditable(!isEditable)}
              className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-300 cursor-pointer ${
                isEditable
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-md shadow-emerald-200/50 animate-pulse"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
              }`}
              title={isEditable ? "Matikan mode edit langsung" : "Aktifkan mode edit langsung tanpa koding"}
            >
              <Sparkles size={14} className={isEditable ? "text-amber-300 fill-amber-300" : "text-slate-400"} />
              <span className="hidden sm:inline">
                {isEditable ? "CMS Mode: AKTIF" : "Mode Edit Langsung"}
              </span>
              <span className="sm:hidden">
                {isEditable ? "CMS" : "Edit"}
              </span>
              {isEditable ? (
                <ToggleRight className="text-emerald-200 fill-emerald-200" size={18} />
              ) : (
                <ToggleLeft className="text-slate-400" size={18} />
              )}
            </button>

            {/* Search Button */}
            <button
              onClick={onOpenSearch}
              className="relative p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-all active:scale-95 border border-slate-100 hover:border-slate-200 cursor-pointer flex items-center gap-2 group"
              title="Cari Produk & Artikel (Ctrl+K)"
            >
              <Search size={20} className="text-slate-600 group-hover:text-emerald-600 transition-colors" />
              <span className="hidden md:inline-block text-[9px] font-bold text-slate-400 bg-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-700 px-1.5 py-0.5 rounded border border-slate-200 group-hover:border-emerald-200 transition-all uppercase tracking-wide">
                Ctrl K
              </span>
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-all active:scale-95 border border-slate-100 hover:border-slate-200 cursor-pointer"
              title="Lihat Keranjang"
            >
              <ShoppingCart size={20} className="text-slate-600" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2.5 rounded-full hover:bg-slate-50 text-slate-700 transition-all border border-transparent hover:border-slate-100"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1 shadow-inner">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isSubmit = item.id === "submit";
            return (
              <div key={item.id} className="space-y-1">
                <button
                  onClick={() => {
                    setActiveTab(item.id);
                    if (isSubmit && setSubmitSubTab) {
                      setSubmitSubTab("form");
                    }
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600 pl-3"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={18} className={isActive ? "text-emerald-600" : "text-slate-400"} />
                  {item.label}
                </button>

                {/* Sub-features (anak fitur) shown nested in mobile menu to clarify structure */}
                {isSubmit && (
                  <div className="pl-8 pr-2 py-1 space-y-1 bg-slate-50/50 rounded-xl border border-slate-100/50">
                    <button
                      onClick={() => {
                        setActiveTab("submit");
                        if (setSubmitSubTab) setSubmitSubTab("form");
                        setIsOpen(false);
                      }}
                      className={`flex items-center gap-2 w-full py-2 px-3 rounded-lg text-left text-xs font-semibold transition-all duration-200 ${
                        isActive && submitSubTab === "form"
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-slate-300">↳</span> 📝 Formulir Daftar Produk
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("submit");
                        if (setSubmitSubTab) setSubmitSubTab("kemitraan");
                        setIsOpen(false);
                      }}
                      className={`flex items-center gap-2 w-full py-2 px-3 rounded-lg text-left text-xs font-semibold transition-all duration-200 ${
                        isActive && submitSubTab === "kemitraan"
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-slate-300">↳</span> 🤝 Mitra & Kalkulator Dampak
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Quick Contact Info Bar at the very bottom of Mobile Drawer Menu */}
          <div className="pt-4 pb-2 border-t border-slate-100 mt-4 space-y-3 px-2">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">
              Hubungi Kami (Contact Person)
            </p>
            <div className="flex flex-col gap-2.5">
              <a 
                href={`mailto:${settings?.contactEmail || "seagrowinfo@gmail.com"}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all text-xs font-bold text-slate-700 border border-slate-100/60"
              >
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                  <Mail size={14} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Email Resmi</span>
                  <span>{settings?.contactEmail || "seagrowinfo@gmail.com"}</span>
                </div>
              </a>

              <a 
                href="https://www.instagram.com/seagrow.id/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all text-xs font-bold text-slate-700 border border-slate-100/60"
              >
                <div className="p-1.5 bg-pink-50 text-pink-600 rounded-lg shrink-0">
                  <Instagram size={14} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Instagram</span>
                  <span>{settings?.contactInstagram || "@seagrow.id"}</span>
                </div>
              </a>

              <a 
                href="https://wa.me/6282360371282" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all text-xs font-bold text-slate-700 border border-slate-100/60"
              >
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                  <Phone size={14} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Nomor Handphone / WhatsApp</span>
                  <span>{settings?.contactWhatsapp || "082360371282"}</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
