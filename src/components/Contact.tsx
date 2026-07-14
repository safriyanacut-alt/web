import React, { useState } from "react";
import { Mail, Phone, Instagram, Send, MapPin, CheckCircle2, ShieldCheck } from "lucide-react";
import { HomepageSettings } from "../types";
import EditableText from "./EditableText";

interface ContactProps {
  settings: HomepageSettings;
  onUpdateSettings: (newSettings: HomepageSettings) => void;
  isEditable: boolean;
  onAddContact?: (contact: { name: string; email: string; message: string }) => void;
}

export default function Contact({ settings, onUpdateSettings, isEditable, onAddContact }: ContactProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const updateField = (key: keyof HomepageSettings, value: string) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert("Silakan isi semua kolom form kontak!");
      return;
    }
    if (onAddContact) {
      onAddContact({ name, email, message });
    }
    setSuccess(true);
    setTimeout(() => {
      setName("");
      setEmail("");
      setMessage("");
      setSuccess(false);
    }, 4000);
  };

  return (
    <div className="py-16 sm:py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Contact Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-emerald-600 font-black text-xs uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100/30">
            Hubungi SeaGrow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
            Saluran Komunikasi Kami
          </h2>
          <p className="text-slate-500 mt-2 text-base font-medium leading-relaxed">
            Punya pertanyaan mengenai produk inovasi mahasiswa, tertarik bermitra dengan Inkubator Bisnis UTU, atau butuh bantuan pemesanan? Silakan hubungi kami.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* LEFT SUB-COLUMN: Channels */}
          <div className="lg:col-span-5">
            
            {/* Contact Channels Info Card */}
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6 h-full flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg tracking-tight mb-6">Kanal Resmi SeaGrow</h3>
                
                <div className="space-y-5">
                  {/* Email Channel */}
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl mt-1 border border-emerald-100">
                      <Mail size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Kirim Surat Elektronik</span>
                      <span className="text-sm font-black text-emerald-700 hover:underline cursor-pointer">
                        <EditableText
                          value={settings.contactEmail}
                          onSave={(val) => updateField("contactEmail", val)}
                          isEditable={isEditable}
                          label="Email Kampus"
                        />
                      </span>
                    </div>
                  </div>

                  {/* WhatsApp Channel */}
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl mt-1 border border-emerald-100">
                      <Phone size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Layanan Konsumen / WhatsApp</span>
                      <span className="text-sm font-black text-emerald-700 hover:underline cursor-pointer">
                        <EditableText
                          value={settings.contactWhatsapp}
                          onSave={(val) => updateField("contactWhatsapp", val)}
                          isEditable={isEditable}
                          label="Nomor WhatsApp Admin"
                        />
                      </span>
                    </div>
                  </div>

                  {/* Instagram Channel */}
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl mt-1 border border-emerald-100">
                      <Instagram size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ikuti Aktivitas Kami di Instagram</span>
                      <span className="text-sm font-black text-emerald-700 hover:underline cursor-pointer">
                        <EditableText
                          value={settings.contactInstagram}
                          onSave={(val) => updateField("contactInstagram", val)}
                          isEditable={isEditable}
                          label="Akun Instagram"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Office Address */}
              <div className="flex items-start gap-3.5 border-t border-slate-100 pt-6 mt-6">
                <div className="p-2.5 bg-slate-50 text-slate-700 rounded-xl mt-1 border border-slate-100">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Sekretariat Pengelola</span>
                  <div className="text-xs text-slate-600 leading-relaxed font-semibold">
                    <EditableText
                      value={settings.contactAddress}
                      onSave={(val) => updateField("contactAddress", val)}
                      type="textarea"
                      isEditable={isEditable}
                      label="Alamat Kampus UTU"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT SUB-COLUMN: Message Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 h-full flex flex-col justify-between">
              
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg tracking-tight mb-2">Kirim Pesan Masukan / Pertanyaan</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6">
                  Sampaikan saran pengembangan platform SeaGrow atau tanyakan informasi detail kerjasama langsung melalui form di bawah ini.
                </p>

                {success ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center space-y-4 my-8 relative">
                    <button
                      type="button"
                      onClick={() => setSuccess(false)}
                      className="absolute top-3 right-3 text-emerald-600 hover:text-emerald-800 font-black text-xs cursor-pointer px-2 py-1 rounded hover:bg-emerald-100/50 transition-colors"
                      title="Tutup Pesan"
                    >
                      ✕
                    </button>
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-xl">
                      ✓
                    </div>
                    <h4 className="text-emerald-900 font-extrabold text-sm uppercase">Pesan Anda Berhasil Terkirim!</h4>
                    <p className="text-emerald-700 text-xs px-4 leading-relaxed font-semibold">
                      Terima kasih atas masukannya. Admin SeaGrow UTU akan segera merespon saran Anda melalui surat elektronik terdaftar.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    {/* Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">Nama Lengkap Anda</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold shadow-inner"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">Alamat Email Aktif</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Contoh: nama@domain.com"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold shadow-inner"
                      />
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-700">Pesan Masukan / Pertanyaan</label>
                      <textarea
                        required
                        rows={6}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tulis pesan lengkap Anda di sini..."
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-800 rounded-xl outline-none transition-all text-xs font-semibold resize-none shadow-inner"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-4 rounded-xl transition-all transform active:scale-95 shadow-md shadow-emerald-200/50 cursor-pointer"
                    >
                      <Send size={14} />
                      <span>Kirim Pesan Ke Pengelola</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Quality certification */}
              <div className="border-t border-slate-100 pt-4 mt-8 flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span>Diawasi langsung oleh Biro Kemahasiswaan & Inkubator Bisnis UTU Meulaboh</span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
