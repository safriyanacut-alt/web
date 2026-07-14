import React, { useState, useEffect, useRef } from "react";
import { Edit3, Check, X, Image, Sparkles, Upload } from "lucide-react";
import { compressAndResizeImage } from "../utils/image";
import { HomepageSettings } from "../types";

interface SeaGrowLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  subtextClass?: string;
  isEditable?: boolean;
  settings?: HomepageSettings;
  onUpdateSettings?: (settings: HomepageSettings) => void;
  layout?: "row" | "col";
  showSubtitle?: boolean;
}

export default function SeaGrowLogo({
  className = "",
  size = 48,
  showText = true,
  subtextClass = "text-[9px]",
  isEditable = false,
  settings,
  onUpdateSettings,
  layout = "row",
  showSubtitle = true
}: SeaGrowLogoProps) {
  const [logoSettings, setLogoSettings] = useState({
    brandName: "SEAGROW",
    brandSubtitle: "Wadah Pertumbuhan Agro-Marine Mahasiswa UTU",
    logoImageUrl: "",
    heroImageUrl: ""
  });

  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [tempBrandName, setTempBrandName] = useState("");
  const [tempBrandSubtitle, setTempBrandSubtitle] = useState("");
  const [tempLogoImageUrl, setTempLogoImageUrl] = useState("");
  const [tempHeroImageUrl, setTempHeroImageUrl] = useState("");

  const loadSettings = () => {
    const saved = localStorage.getItem("seagrow_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLogoSettings({
          brandName: parsed.brandName || "SEAGROW",
          brandSubtitle: parsed.brandSubtitle || "Wadah Pertumbuhan Agro-Marine Mahasiswa UTU",
          logoImageUrl: parsed.logoImageUrl || "/src/assets/images/seagrow_logo_1783702383518.jpg",
          heroImageUrl: parsed.heroImageUrl || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800"
        });
      } catch (e) {}
    } else {
      // Set to default when there's no saved local storage
      setLogoSettings({
        brandName: "SEAGROW",
        brandSubtitle: "Wadah Pertumbuhan Agro-Marine Mahasiswa UTU",
        logoImageUrl: "/src/assets/images/seagrow_logo_1783702383518.jpg",
        heroImageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800"
      });
    }
  };

  useEffect(() => {
    loadSettings();

    const handleUpdate = () => {
      loadSettings();
    };

    window.addEventListener("storage", handleUpdate);
    window.addEventListener("seagrow_settings_updated", handleUpdate);

    return () => {
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("seagrow_settings_updated", handleUpdate);
    };
  }, []);

  const [isLogoUploading, setIsLogoUploading] = useState(false);
  const [isHeroUploading, setIsHeroUploading] = useState(false);

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsLogoUploading(true);
        // Logo can be small, say max 256x256
        const compressed = await compressAndResizeImage(file, 256, 256, 0.85);
        setTempLogoImageUrl(compressed);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses gambar logo.");
      } finally {
        setIsLogoUploading(false);
      }
    }
  };

  const handleHeroFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsHeroUploading(true);
        // Hero banner can be 1000x600 for standard quality
        const compressed = await compressAndResizeImage(file, 1000, 600, 0.7);
        setTempHeroImageUrl(compressed);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Gagal memproses gambar banner.");
      } finally {
        setIsHeroUploading(false);
      }
    }
  };

  const currentBrandName = settings?.brandName ?? logoSettings.brandName;
  const currentBrandSubtitle = settings?.brandSubtitle ?? logoSettings.brandSubtitle;
  const currentLogoImageUrl = settings?.logoImageUrl ?? logoSettings.logoImageUrl;
  const currentHeroImageUrl = settings?.heroImageUrl ?? logoSettings.heroImageUrl;

  const handleOpenEdit = (e: React.MouseEvent) => {
    if (!isEditable) return;
    e.stopPropagation();
    e.preventDefault();
    setTempBrandName(currentBrandName);
    setTempBrandSubtitle(currentBrandSubtitle);
    setTempLogoImageUrl(currentLogoImageUrl);
    setTempHeroImageUrl(currentHeroImageUrl);
    setIsPopoverOpen(true);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const updated = {
      brandName: tempBrandName,
      brandSubtitle: tempBrandSubtitle,
      logoImageUrl: tempLogoImageUrl,
      heroImageUrl: tempHeroImageUrl
    };

    if (onUpdateSettings && settings) {
      onUpdateSettings({
        ...settings,
        ...updated
      });
    } else {
      const saved = localStorage.getItem("seagrow_settings");
      let currentSettings = {};
      if (saved) {
        try {
          currentSettings = JSON.parse(saved);
        } catch (err) {}
      }

      const newLocalSettings = {
        ...currentSettings,
        ...updated
      };

      localStorage.setItem("seagrow_settings", JSON.stringify(newLocalSettings));
      window.dispatchEvent(new Event("seagrow_settings_updated"));
    }
    
    setIsPopoverOpen(false);
  };

  return (
    <div 
      className={`relative flex ${layout === "col" ? "flex-col items-center text-center justify-center" : "items-center"} gap-3 select-none ${className} ${
        isEditable ? "cursor-pointer border border-dashed border-emerald-400 hover:border-emerald-600 hover:bg-emerald-50/40 p-1.5 rounded-xl transition-all" : ""
      }`}
      onClick={handleOpenEdit}
      title={isEditable ? "Klik untuk mengedit Tulisan Logo & Gambar-Gambar Utama" : undefined}
    >
      {/* Logo Icon Area */}
      {currentLogoImageUrl ? (
        <img
          src={currentLogoImageUrl}
          alt={currentBrandName}
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          className="rounded-xl object-cover flex-shrink-0 shadow-sm border border-slate-200"
          style={{ width: size, height: size }}
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 500 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="flex-shrink-0 drop-shadow-md"
        >
          <defs>
            <linearGradient id="seagrow-grad" x1="250" y1="50" x2="250" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="60%" stopColor="#059669" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id="wave-grad" x1="100" y1="350" x2="400" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id="wave-grad-light" x1="100" y1="300" x2="400" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id="leaf-grad" x1="200" y1="20" x2="300" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="side-body-grad" x1="100" y1="200" x2="250" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {/* Background Outer Wave Cradle (Sweeping up the left and right sides) */}
          <path
            d="M 110,270 C 100,340 160,410 250,410 C 340,410 400,340 390,270 C 405,320 395,385 355,405 C 310,425 190,425 145,405 C 105,385 95,320 110,270 Z"
            fill="url(#wave-grad-light)"
            opacity="0.8"
          />

          {/* Middle Wave Cradle */}
          <path
            d="M 125,290 C 115,350 170,400 250,400 C 330,400 385,350 375,290 C 385,325 380,365 350,385 C 315,405 185,405 150,385 C 120,365 115,325 125,290 Z"
            fill="url(#wave-grad)"
          />

          {/* Central Figure (The leader / main growing pillar) */}
          <path
            d="M 215,335 C 215,260 225,200 250,200 C 275,200 285,260 285,335 C 265,315 235,315 215,335 Z"
            fill="url(#seagrow-grad)"
          />

          {/* Left Wing / Arm of Central Figure */}
          <path
            d="M 215,280 C 190,240 215,190 250,190 C 230,190 220,230 225,280 Z"
            fill="#059669"
            opacity="0.85"
          />

          {/* Right Wing / Arm of Central Figure */}
          <path
            d="M 285,280 C 310,240 285,190 250,190 C 270,190 280,230 275,280 Z"
            fill="#059669"
            opacity="0.85"
          />

          {/* Left Figure (Teal person curve) */}
          <path
            d="M 165,255 C 145,255 135,285 140,330 C 150,330 165,330 175,315 C 185,300 180,270 165,255 Z"
            fill="url(#side-body-grad)"
          />
          <path
            d="M 140,330 C 130,275 160,245 165,255 C 150,265 145,295 155,330 Z"
            fill="#0D9488"
            opacity="0.9"
          />

          {/* Right Figure (Teal person curve) */}
          <path
            d="M 335,255 C 355,255 365,285 360,330 C 350,330 335,330 325,315 C 315,300 320,270 335,255 Z"
            fill="url(#side-body-grad)"
          />
          <path
            d="M 360,330 C 370,275 340,245 335,255 C 350,265 355,295 345,330 Z"
            fill="#0D9488"
            opacity="0.9"
          />

          {/* Heads for all three figures */}
          <circle cx="250" cy="170" r="22" fill="url(#leaf-grad)" />
          <circle cx="165" cy="230" r="15" fill="url(#side-body-grad)" />
          <circle cx="335" cy="230" r="15" fill="url(#side-body-grad)" />

          {/* Leaves on top of Central Figure */}
          {/* Left Leaf */}
          <path
            d="M 250,140 C 230,105 185,85 155,110 C 145,120 165,145 205,150 C 225,152 245,147 250,140 Z"
            fill="url(#leaf-grad)"
          />
          {/* Right Leaf */}
          <path
            d="M 250,140 C 270,105 315,85 345,110 C 355,120 335,145 295,150 C 275,152 255,147 250,140 Z"
            fill="url(#leaf-grad)"
          />

          {/* Dynamic Front Swirling Ocean Wave */}
          <path
            d="M 125,310 C 170,350 210,350 250,325 C 290,300 330,310 375,310 C 350,365 280,380 250,380 C 220,380 150,365 125,310 Z"
            fill="url(#wave-grad)"
          />

          {/* Water Droplet (Teardrop shape) at bottom center of central figure */}
          <path
            d="M 250,275 C 232,300 232,325 250,325 C 268,325 268,300 250,275 Z"
            fill="#FFFFFF"
          />
          {/* Two small inner seeds / heads inside water droplet representing cooperation */}
          <circle cx="243" cy="310" r="4.5" fill="#1E40AF" />
          <circle cx="257" cy="310" r="4.5" fill="#1E40AF" />
        </svg>
      )}

      {/* Brand Text */}
      {showText && (
        <div className={`flex flex-col ${layout === "col" ? "items-center text-center" : ""}`}>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 bg-clip-text text-transparent uppercase font-sans">
            {currentBrandName}
          </span>
          {showSubtitle && (
            <span className={`text-slate-500 font-medium tracking-wide leading-none uppercase font-sans ${subtextClass} ${layout === "col" ? "text-center" : ""}`}>
              {currentBrandSubtitle}
            </span>
          )}
        </div>
      )}

      {/* Edit indicator tag */}
      {isEditable && (
        <div className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-sm">
          <Edit3 size={10} />
        </div>
      )}

      {/* Branding Edit Popover Modal */}
      {isPopoverOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4"
          onClick={(e) => { e.stopPropagation(); setIsPopoverOpen(false); }}
        >
          <div 
            className="bg-white rounded-2xl p-6 shadow-xl border border-slate-100 max-w-md w-full space-y-4 text-left animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-emerald-600" />
                <h3 className="font-extrabold text-slate-900 text-base">Ubah Logo & Branding</h3>
              </div>
              <button 
                onClick={() => setIsPopoverOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Nama Brand Utama</label>
                <input
                  type="text"
                  value={tempBrandName}
                  onChange={(e) => setTempBrandName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  placeholder="Contoh: SEAGROW"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Slogan / Subtitle Brand</label>
                <input
                  type="text"
                  value={tempBrandSubtitle}
                  onChange={(e) => setTempBrandSubtitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold"
                  placeholder="Contoh: Wadah Pertumbuhan Agro-Marine Mahasiswa UTU"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Gambar Logo Kustom</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tempLogoImageUrl}
                    disabled={isLogoUploading}
                    onChange={(e) => setTempLogoImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold disabled:opacity-50"
                    placeholder="Masukkan URL atau pilih file..."
                  />
                  <input
                    type="file"
                    ref={logoInputRef}
                    accept="image/*"
                    disabled={isLogoUploading}
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={isLogoUploading}
                    className={`flex items-center gap-1 px-3 py-2 border text-xs font-bold rounded-xl cursor-pointer transition-all ${
                      isLogoUploading 
                        ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed" 
                        : "bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    <Upload size={14} className={isLogoUploading ? "animate-bounce" : ""} />
                    <span>{isLogoUploading ? "Proses..." : "Upload"}</span>
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 leading-tight">Biarkan kosong untuk menggunakan logo resmi SeaGrow bawaan, atau unggah foto.</p>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Gambar Banner / Hero Utama</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tempHeroImageUrl}
                    disabled={isHeroUploading}
                    onChange={(e) => setTempHeroImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold disabled:opacity-50"
                    placeholder="Masukkan URL atau pilih file..."
                  />
                  <input
                    type="file"
                    ref={heroInputRef}
                    accept="image/*"
                    disabled={isHeroUploading}
                    onChange={handleHeroFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => heroInputRef.current?.click()}
                    disabled={isHeroUploading}
                    className={`flex items-center gap-1 px-3 py-2 border text-xs font-bold rounded-xl cursor-pointer transition-all ${
                      isHeroUploading 
                        ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed" 
                        : "bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    <Upload size={14} className={isHeroUploading ? "animate-bounce" : ""} />
                    <span>{isHeroUploading ? "Proses..." : "Upload"}</span>
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 leading-tight">Ubah gambar ilustrasi banner di halaman depan secara instan!</p>
              </div>

              {/* Info Ekspor & Penjelasan untuk Pengunjung Lain */}
              <div className="bg-emerald-50/50 border border-emerald-150 rounded-xl p-3 text-xs space-y-1.5">
                <span className="font-bold text-emerald-800 flex items-center gap-1 text-[11px]">
                  <span>💡</span> Info Sinkronisasi Logo Permanen
                </span>
                <p className="text-[10px] text-slate-600 leading-relaxed">
                  Perubahan logo/branding yang Anda lakukan saat ini tersimpan di memori browser Anda (Local Storage). Pengunjung lain akan melihat logo bawaan kecuali perubahan ini dipasang permanen ke dalam file kode website.
                </p>
                <p className="text-[10px] text-slate-600 leading-relaxed">
                  <strong>Bagaimana agar permanen untuk semua orang?</strong> Silakan beritahu saya teks logo yang baru, atau <strong>salin kode konfigurasi di bawah ini</strong> lalu kirimkan ke kolom chat:
                </p>
                <div 
                  className="bg-slate-900 text-emerald-400 font-mono text-[9px] p-2 rounded-lg break-all select-all cursor-pointer border border-slate-800"
                  title="Klik untuk memilih semua teks lalu Salin (Ctrl+C)"
                >
                  {`{"brandName": "${tempBrandName || "SEAGROW"}", "brandSubtitle": "${tempBrandSubtitle || "Wadah Pertumbuhan Agro-Marine Mahasiswa UTU"}", "logoImageUrl": "${tempLogoImageUrl || ""}"}`}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 justify-end border-t border-slate-100">
              <button
                onClick={() => setIsPopoverOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-200 transition-all cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
