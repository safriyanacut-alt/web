import React, { useState, useEffect } from "react";
import { Image } from "lucide-react";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export default function ProductImage({ src, alt, className = "" }: ProductImageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Reset states if src changes
  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [src]);

  const imageSrc = src ? src.trim() : "";

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100 flex items-center justify-center">
      {/* Loading Skeleton */}
      {loading && !error && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50">
          <div className="w-7 h-7 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-2" />
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest animate-pulse">Memuat...</span>
        </div>
      )}

      {/* Error Fallback or Empty Src */}
      {error || !imageSrc ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50/30 to-slate-100/80 p-4 text-center">
          <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full mb-1.5 shadow-xs">
            <Image size={20} className="text-emerald-600" />
          </div>
          <span className="text-[11px] font-black text-slate-800 leading-none">SeaGrow Inovasi</span>
          <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-1">Gambar tidak tersedia</span>
        </div>
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onLoad={() => setLoading(false)}
          onError={() => {
            setError(true);
            setLoading(false);
          }}
          className={`${className} ${loading ? "invisible" : "visible"} transition-all duration-300`}
        />
      )}
    </div>
  );
}
