import { Product, Article, HomepageSettings, CollaborationSubmission, ContactSubmission, Metric, ValueHighlight, Builder, Testimonial } from "./types";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Minyak Pala Meulaboh Premium",
    category: "Agro-Marine",
    price: 75000,
    status: "Ready Stock",
    makerName: "Yusuf Al-Farabi & Tim",
    makerMajor: "Agroteknologi, UTU 2023",
    description: "Minyak Pala premium yang diekstrak dengan metode cold-press dari biji pala pilihan hasil perkebunan rakyat di Meulaboh, Aceh Barat. Memiliki aroma khas menenangkan, berkhasiat meringankan sakit kepala, insomnia, serta nyeri otot. Diproduksi higienis tanpa campuran bahan kimia sintetis.",
    impact: "Pemberdayaan kelompok tani pala lokal di Meulaboh melalui pembelian harga wajar (fair trade), meningkatkan pendapatan mereka sebesar 25%, serta mengurangi limbah kulit pala menjadi pupuk kompos.",
    origin: "Program Mahasiswa Wirausaha (PMW) Universitas Teuku Umar 2025",
    fundingSource: "Dana Hibah Internal UTU & Program Kewirausahaan Mahasiswa",
    awards: [
      "Juara 1 Lomba Produk Inovasi Kewirausahaan Aceh 2025",
      "Peraih Medali Emas Kewirausahaan Mahasiswa Nasional (KMN)",
      "Lolos Pendanaan KMI Award 2025"
    ],
    badge: "Juara Nasional",
    imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=600",
    sales: 142,
    views: 654,
    createdAt: "2026-03-10T12:00:00Z"
  },
  {
    id: "prod-2",
    name: "ChitoGlucan - Krupuk Rumput Laut Kitosan",
    category: "Olahan Makanan",
    price: 15000,
    status: "Ready Stock",
    makerName: "Siti Aminah & Kelompok",
    makerMajor: "Teknologi Hasil Perikanan, UTU 2024",
    description: "Krupuk sehat berkalsium tinggi yang diformulasikan dari rumput laut segar pesisir Barat Aceh dikombinasikan dengan kitosan dari kulit udang. Renyah, gurih alami tanpa MSG, serta kaya akan serat dan mineral penting untuk metabolisme tubuh.",
    impact: "Memanfaatkan limbah kulit udang dari industri pengolahan lokal Meulaboh sehingga meminimalisir pencemaran lingkungan pesisir sekaligus mengedukasi masyarakat pesisir tentang diversifikasi rumput laut.",
    origin: "Program Kreativitas Mahasiswa Bidang Kewirausahaan (PKM-K) 2025",
    fundingSource: "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Belmawa)",
    awards: [
      "Gold Medal di Pekan Ilmiah Mahasiswa Nasional (PIMNAS) ke-38",
      "Favorit Juri dalam Gelaran Pameran Produk Bahari Nusantara"
    ],
    badge: "Gold Medal",
    imageUrl: "https://images.unsplash.com/photo-1599490659213-e2b9527bb087?auto=format&fit=crop&q=80&w=600",
    sales: 320,
    views: 1240,
    createdAt: "2026-04-12T10:30:00Z"
  },
  {
    id: "prod-3",
    name: "AlgaGrow - Pupuk Organik Cair Ekstrak Alga",
    category: "Teknologi",
    price: 35000,
    status: "Pre-Order",
    makerName: "Rian Hidayat & Tim Riset",
    makerMajor: "Akuakultur, UTU 2023",
    description: "Formula pupuk organik cair yang memanfaatkan ekstrak alga cokelat (Sargassum sp.) yang melimpah di perairan pantai Meulaboh. Mengandung hormon pertumbuhan alami (auksin, giberelin, sitokinin) yang mempercepat pembungaan, pembuahan, serta meningkatkan imunitas tanaman hortikultura.",
    impact: "Membantu petani mengalihkan penggunaan pupuk kimia ke organik secara murah dan lokal, mengembalikan kesuburan tanah rawa gambut di pesisir Meulaboh, serta memanen alga yang berlebih di pantai.",
    origin: "Inkubator Bisnis Agro-Marine UTU Career Center",
    fundingSource: "Pendanaan Mandiri Kelompok & Dukungan Inkubator Bisnis UTU",
    awards: [
      "Finalis National Entrepreneurship Challenge (NEC) 2025",
      "Top 10 Startup Inovatif Mahasiswa UTU 2025"
    ],
    badge: "Finalis",
    imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=600",
    sales: 58,
    views: 489,
    createdAt: "2026-05-01T08:15:00Z"
  },
  {
    id: "prod-4",
    name: "RhizoTea - Teh Celup Daun Mangrove",
    category: "Olahan Makanan",
    price: 25000,
    status: "Ready Stock",
    makerName: "Laila Wardani & Tim",
    makerMajor: "Ilmu Kelautan, UTU 2024",
    description: "Teh herbal fungsional yang dibuat dari pucuk daun mangrove Rhizophora mucronata pilihan yang dikeringkan sempurna. Kaya akan kandungan antioksidan, flavonoid, dan tanin untuk membantu mendetoksifikasi tubuh, menurunkan gula darah, serta merilekskan pikiran.",
    impact: "Meningkatkan kepedulian mahasiswa dan pemuda Meulaboh terhadap kelestarian hutan mangrove. Sebagian keuntungan disalurkan langsung untuk aksi penanaman bibit mangrove mingguan di pesisir pantai.",
    origin: "Program Pengembangan Pemberdayaan Desa (P3D) UTU",
    fundingSource: "Dana Hibah Belmawa & CSR Perusahaan Daerah",
    awards: [
      "Silver Medal pada World Young Inventors Exhibition (WYIE) 2025",
      "Sertifikasi Produk Halal dan Dinkes P-IRT Tercepat Kategori Mahasiswa"
    ],
    badge: "Silver Medal",
    imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600",
    sales: 110,
    views: 540,
    createdAt: "2026-04-20T14:45:00Z"
  },
  {
    id: "prod-5",
    name: "EcoFeed - Pakan Ikan Sidat Nutrisi Tinggi",
    category: "Agro-Marine",
    price: 48000,
    status: "Pre-Order",
    makerName: "Muhammad Farhan",
    makerMajor: "Perikanan & Peternakan, UTU 2023",
    description: "Pakan pelet apung bernutrisi tinggi khusus untuk budidaya sidat dan ikan karnivora air tawar. Menggunakan formulasi tepung ikan rucah pesisir Meulaboh, tepung maggot BSF hasil limbah organik pertanian, serta diperkaya multivitamin untuk mempercepat laju pertumbuhan harian ikan.",
    impact: "Mendukung kemandirian pakan ikan lokal Aceh yang selama ini diimpor dari luar pulau. Menurunkan biaya produksi pembudidaya ikan lokal hingga 30% dan mendaur ulang limbah pasar buah Meulaboh.",
    origin: "Program Riset Kolaborasi Mahasiswa UTU & Politeknik Indonesia",
    fundingSource: "Skema Riset Mahasiswa Unggulan Universitas Teuku Umar",
    awards: [
      "Juara 2 National Youth Technology Innovation (NYTI) 2025",
      "Paten Sederhana Terdaftar Kategori Formulasi Pakan Mandiri"
    ],
    badge: "Juara Nasional",
    imageUrl: "https://images.unsplash.com/photo-1518049360754-dbf38927a421?auto=format&fit=crop&q=80&w=600",
    sales: 45,
    views: 312,
    createdAt: "2026-05-15T09:00:00Z"
  },
  {
    id: "prod-6",
    name: "Nipah Bag - Tas Anyaman Serat Nipah",
    category: "Kerajinan",
    price: 120000,
    status: "Ready Stock",
    makerName: "Cut Nyak Sabrina & Komunitas Srikandi",
    makerMajor: "Sosiologi & Ekonomi, UTU 2024",
    description: "Tas tangan dan clutch eksklusif yang dianyam secara manual oleh mahasiswi UTU berkolaborasi dengan ibu-ibu pesisir Meulaboh. Menggunakan bahan dasar serat pelepah nipah (Nypa fruticans) yang dikeringkan dan dirawat anti-jamur, dilengkapi tali kulit sintetis berkualitas.",
    impact: "Pemberdayaan ekonomi wanita pesisir (ibu rumah tangga) di sekitar muara sungai Meulaboh dengan memberikan upah layak, meningkatkan kesadaran konservasi nipah pelindung pesisir.",
    origin: "Program Pengabdian Masyarakat Program Holistik Pembinaan dan Pemberdayaan Desa (PHP2D)",
    fundingSource: "Direktorat Jenderal Pembelajaran dan Kemahasiswaan Kemendikbudristek",
    awards: [
      "Finalis Lomba Produk Kreatif Kriya Nusantara 2025",
      "Produk Kerajinan Terfavorit pada Expo Dekranasda Aceh Barat"
    ],
    badge: "Finalis",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=600",
    sales: 78,
    views: 421,
    createdAt: "2026-05-10T16:20:00Z"
  }
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: "art-1",
    title: "Peluang Emas Wirausaha Agro-Marine bagi Mahasiswa UTU",
    excerpt: "Meulaboh memiliki bentang alam pesisir dan pertanian yang kaya. Bagaimana mahasiswa UTU dapat memanfaatkannya menjadi bisnis rintisan bernilai tinggi?",
    content: `Aceh Barat, khususnya wilayah Meulaboh, dianugerahi potensi sumber daya alam yang luar biasa subur dari sektor daratan (pertanian) dan kekayaan kelautan yang luas biasa. Inilah yang melandasi Universitas Teuku Umar (UTU) untuk menaruh fokus besar pada bidang Agro-Marine.

Bagi mahasiswa, ini bukan sekadar fokus akademik, melainkan ladang wirausaha yang belum tergarap maksimal. Dengan kemajuan teknologi digital dan akses pendanaan kewirausahaan seperti PMW, PKM-K, dan hibah P2MW dari Kemendikbud, mahasiswa UTU kini berada di garis depan inovasi produk.

Beberapa peluang emas yang bisa dieksplorasi antara lain:
1. **Bio-Teknologi Kelautan**: Pembuatan pupuk organik cair dari alga pantai, pakan ikan alternatif berbasis limbah, atau ekstraksi kitosan dari sisa udang.
2. **Olahan Pangan Fungsional**: Pengolahan buah pala Meulaboh menjadi minyak esensial berkhasiat, teh herbal daun pesisir, atau biskuit bergizi tinggi dari ikan lokal.
3. **Kriya Berkelanjutan**: Memanfaatkan tanaman pesisir seperti nipah, eceng gondok rawa, atau limbah batok kelapa menjadi produk fesyen berkualitas tinggi.

Kunci utama kesuksesan wirausaha mahasiswa ini terletak pada kolaborasi lintas jurusan. Ketika mahasiswa Agroteknologi bersatu dengan Teknik Industri dan Akuntansi, sebuah ide mentah dapat bertransformasi menjadi produk pasar siap jual yang mandiri dan berdampak sosial nyata.`,
    category: "Agro-Marine",
    date: "2026-06-15",
    author: "Dr. Ir. Teuku Alaudin, M.Sc.",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600",
    readTime: "4 Menit"
  },
  {
    id: "art-2",
    title: "Kisah Sukses Kelompok RhizoTea: Dari Tugas Kuliah ke Panggung Dunia",
    excerpt: "Bagaimana kelompok mahasiswi Ilmu Kelautan UTU berhasil merubah tanaman pelindung abrasi pantai menjadi produk teh herbal bernilai ekspor dan menjuarai kompetisi internasional.",
    content: `Berawal dari tugas praktikum lapangan Ekologi Pesisir di pantai Meulaboh, Laila Wardani dan ketiga rekannya merasa prihatin dengan banyaknya pucuk tanaman mangrove yang patah akibat sapuan ombak kuat, sementara masyarakat belum mengetahui khasiat daun tersebut.

Berbekal literatur riset, mereka menguji kandungan antioksidan pada daun mangrove jenis Rhizophora mucronata. Hasilnya luar biasa: daun ini memiliki senyawa polifenol aktif yang mampu menetralkan radikal bebas dan menurunkan kadar glukosa dalam tubuh.

"Awalnya kami hanya coba menjemur di kos-kosan dan menyeduhnya untuk dosen pembimbing kami. Beliau sangat antusias dan menyuruh kami mendaftarkan ke program PKM Kewirausahaan," kenang Laila dengan mata berbinar.

Setelah lolos pendanaan Kemendikbud, kelompok yang diberi nama **RhizoTea** ini mulai memperbaiki kualitas kemasan, higienitas pengolahan, serta mengurus izin Dinkes P-IRT dan Halal MUI dengan dibantu inkubator bisnis kampus.

Puncaknya, pada ajang World Young Inventors Exhibition (WYIE) 2025 lalu, inovasi teh mangrove fungsional ini berhasil menarik perhatian juri internasional dan diganjar **Silver Medal**, mengalahkan puluhan inovator dari berbagai penjuru dunia. Kini, RhizoTea tidak hanya melayani pemesanan lokal di Meulaboh dan Banda Aceh, tetapi mulai merambah pasar nasional melalui platform digital SeaGrow.`,
    category: "Cerita Komunitas",
    date: "2026-06-28",
    author: "Tim Media SeaGrow",
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=600",
    readTime: "5 Menit"
  },
  {
    id: "art-3",
    title: "Menerapkan Konsep Blue Economy di Pesisir Meulaboh",
    excerpt: "Prinsip ekonomi biru bukan hanya menjaga kelestarian laut, tetapi menciptakan lapangan kerja hijau bagi mahasiswa dan pemuda lokal. Mari pelajari implementasinya.",
    content: `Konsep *Blue Economy* atau Ekonomi Biru menekankan penggunaan sumber daya laut secara berkelanjutan untuk pertumbuhan ekonomi, sekaligus menjaga kesehatan ekosistem laut. Bagi pesisir Barat Aceh seperti Meulaboh, prinsip ini sangat relevan mengingat mata pencaharian sebagian besar masyarakat bergantung pada laut.

Mahasiswa Universitas Teuku Umar memiliki peran strategis sebagai agen perubahan (*agent of change*) untuk menyebarluaskan konsep ini melalui aksi nyata dan kewirausahaan sosial.

Implementasi Ekonomi Biru yang sedang dirintis oleh mahasiswa SeaGrow meliputi:
- **Zero Waste Fisheries**: Mengolah sisa pengolahan ikan (tulang, kepala, jeroan) menjadi tepung pakan bernutrisi tinggi atau minyak ikan murni.
- **Ekowisata Edukatif**: Membuka jalur pelestarian penyu dan penanaman mangrove berbayar yang dikelola langsung oleh kelompok mahasiswa pecinta alam bekerjasama dengan karang taruna desa pesisir.
- **Inovasi Material Ramah Lingkungan**: Mengembangkan pengganti styrofoam kemasan ikan berbasis serat rumput laut atau pelepah kelapa sawit pesisir.

Melalui sinergi sains, teknologi, dan kewirausahaan kreatif, generasi muda UTU membuktikan bahwa mencintai laut bisa sejalan dengan mendapatkan rezeki yang halal dan melimpah. Dari laut kita hidup, kepada laut kita berbakti.`,
    category: "Kewirausahaan",
    date: "2026-07-02",
    author: "Rahmawati, S.Pi., M.Si.",
    imageUrl: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600",
    readTime: "6 Menit"
  }
];

export const DEFAULT_HOMEPAGE_SETTINGS: HomepageSettings = {
  heroTitle: "Etalase Karya Agro-Marine Mahasiswa Universitas Teuku Umar",
  heroSubtitle: "Platform resmi hilirisasi produk inovasi, riset, dan wirausaha agro-marine mahasiswa UTU Meulaboh. Menghubungkan inovator muda dengan mitra, investor, dan konsumen untuk dampak berkelanjutan.",
  ctaTextPrimary: "Jelajahi Inovasi",
  ctaTextSecondary: "Submit Inovasi",
  philosophyTagline: "Sinergi Potensi Lokal, Menumbuhkan Kreasi, Menghadirkan Dampak Nyata untuk Aceh Barat.",
  philosophySea: "Gelombang laut melambangkan sumber kehidupan, luasnya potensi, dan semangat untuk terus bergerak. Laut mengajarkan kita tentang kedalaman ilmu, ketenangan dalam menghadapi tantangan, dan kekuatan untuk beradaptasi.",
  philosophyGrowPlant: "Melambangkan kehidupan, harapan, dan pertumbuhan yang berkelanjutan. Seperti tanaman yang berkembang dari akar yang kuat, setiap potensi memerlukan fondasi berupa ilmu, karakter, dan lingkungan yang mendukung agar dapat tumbuh secara optimal.",
  philosophyGrowDevelop: "Melambangkan proses pengembangan potensi melalui pembelajaran, kolaborasi, dan pelayanan. SEAGROW menjadi wadah bagi mahasiswa Universitas Teuku Umar untuk terus berkembang, menciptakan inovasi, serta memberikan manfaat bagi kampus dan masyarakat.",
  contactEmail: "seagrowinfo@gmail.com",
  contactInstagram: "@seagrow.id",
  contactWhatsapp: "082360371282",
  contactAddress: "Gedung Inkubator Bisnis Kewirausahaan, Kampus Universitas Teuku Umar, Alue Peunyareng, Ujong Tanoh Darat, Meulaboh, Aceh Barat, Indonesia.",
  brandName: "SEAGROW",
  brandSubtitle: "Inovasi Kewirausahaan Agro-Marine Mahasiswa Universitas Teuku Umar",
  logoImageUrl: "/src/assets/images/seagrow_logo_1783702383518.jpg",
  heroImageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
  showHeroImage: false,
  heroBgImageUrl: "/src/assets/images/utu_agro_marine_bg_1783657513797.jpg",
  showHeroBgImage: true,
  heroBannerImages: [
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1530982009880-aacb15bda804?auto=format&fit=crop&q=80&w=800"
  ],
  announcement: "PENGUMUMAN UTU: Batas pendaftaran program pendanaan Inkubator Bisnis SeaGrow 2026 diperpanjang hingga 31 Juli 2026. Hubungi panitia untuk panduan proposal!",
  showAnnouncement: true,
  qrisBarcodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://seagrow.id/qris-pembayaran-utu",
  sdgLogoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Sustainable_Development_Goals.svg/1200px-Sustainable_Development_Goals.svg.png",
  slideInnovators: [
    {
      name: "Yusuf Al-Farabi & Tim",
      major: "Agroteknologi (FP UTU)",
      productName: "Minyak Pala Meulaboh Premium",
      role: "Inovator Utama",
      impact: "Minyak Pala premium yang diekstrak dengan metode cold-press dari biji pala pilihan hasil perkebunan rakyat di Meulaboh, Aceh Barat. Memiliki aroma khas menenangkan, berkhasiat meringankan sakit kepala, insomnia, serta nyeri otot. Diproduksi higienis tanpa campuran bahan kimia sintetis.",
      badge: "Juara 1 Inovasi Aceh 2025",
      iconName: "sprout"
    },
    {
      name: "Siti Aminah & Kelompok",
      major: "Teknologi Hasil Perikanan (FPIK UTU)",
      productName: "ChitoGlucan - Krupuk Rumput Laut Kitosan",
      role: "Biotech & Food Processing Lead",
      impact: "Krupuk sehat berkalsium tinggi yang diformulasikan dari rumput laut segar pesisir Barat Aceh dikombinasikan dengan kitosan dari kulit udang. Renyah, gurih alami tanpa MSG, serta kaya akan serat dan mineral penting untuk metabolisme tubuh.",
      badge: "PIMNAS 38 Gold Medal",
      iconName: "anchor"
    },
    {
      name: "Rian Hidayat & Tim Riset",
      major: "Akuakultur (FPIK UTU)",
      productName: "AlgaGrow - Pupuk Organik Ekstrak Alga",
      role: "Agro-Marine Bio-Technology Lead",
      impact: "Formula pupuk organik cair yang memanfaatkan ekstrak alga cokelat (Sargassum sp.) yang melimpah di perairan pantai Meulaboh. Mengandung hormon pertumbuhan alami (auksin, giberelin, sitokinin) yang mempercepat pembungaan, pembuahan, serta meningkatkan imunitas tanaman hortikultura.",
      badge: "Top 10 Startup Inovatif UTU",
      iconName: "cpu"
    },
    {
      name: "Laila Wardani & Tim",
      major: "Ilmu Kelautan (FPIK UTU)",
      productName: "RhizoTea - Teh Celup Daun Mangrove",
      role: "Eco-Entrepreneurship Lead",
      impact: "Teh herbal fungsional yang dibuat dari pucuk daun mangrove Rhizophora mucronata pilihan yang dikeringkan sempurna. Kaya akan kandungan antioksidan, flavonoid, dan tanin untuk membantu mendetoksifikasi tubuh, menurunkan gula darah, serta merilekskan pikiran.",
      badge: "WYIE 2025 Silver Medal",
      iconName: "handshake"
    },
    {
      name: "Muhammad Farhan",
      major: "Perikanan & Peternakan (FPIK UTU)",
      productName: "EcoFeed - Pakan Ikan Sidat",
      role: "Marine Biotech Specialist",
      impact: "Pakan pelet apung bernutrisi tinggi khusus untuk budidaya sidat dan ikan karnivora air tawar. Menggunakan formulasi tepung ikan rucah pesisir Meulaboh, tepung maggot BSF hasil limbah organik pertanian, serta diperkaya multivitamin untuk mempercepat laju pertumbuhan harian ikan.",
      badge: "Paten Sederhana Terdaftar",
      iconName: "sparkles"
    }
  ]
};

export const INITIAL_COLLABORATIONS: CollaborationSubmission[] = [
  {
    id: "collab-1",
    name: "Dr. Teuku Iskandar",
    org: "Pemerintah Daerah Aceh Barat (Dinas Kelautan)",
    contact: "081122334455",
    message: "Tertarik bekerjasama dalam hilirisasi ChitoGlucan (krupuk rumput laut kitosan) agar bisa diserap oleh posyandu-posyandu sebagai suplemen penekan angka stunting balita.",
    role: "buyer",
    optionLabel: "Serap produk mahasiswa untuk CSR / program sosial",
    createdAt: "2026-07-08T10:15:00.000Z"
  },
  {
    id: "collab-2",
    name: "CV. Aneka Hasil Pesisir",
    org: "Mitra Usaha Meulaboh",
    contact: "085260601234",
    message: "Kami ingin menjadi distributor resmi Minyak Pala Meulaboh Premium untuk didistribusikan ke jaringan hotel dan apotek di seluruh Banda Aceh.",
    role: "producer",
    optionLabel: "Kerjasama distribusi & waralaba ritel",
    createdAt: "2026-07-09T14:30:00.000Z"
  },
  {
    id: "collab-3",
    name: "Rahmat Maulana",
    org: "Teknik Mesin (FT UTU)",
    contact: "082345678901",
    message: "Saya punya tim yang mengembangkan mesin penyaring partikel mikro untuk minyak pala. Bisakah kita kolaborasikan dengan Inkubator SeaGrow untuk diuji coba langsung di alat produksi?",
    role: "innovator",
    optionLabel: "Akses dana hibah startup & kompetisi nasional",
    createdAt: "2026-07-10T08:00:00.000Z"
  }
];

export const INITIAL_CONTACTS: ContactSubmission[] = [
  {
    id: "contact-1",
    name: "Cut Nyak Meutia",
    email: "meutia.cut@gmail.com",
    message: "Halo, saya perwakilan dari UMKM kuliner di Meulaboh. Apakah SeaGrow membuka pendaftaran pelatihan kemasan steril bagi produk olahan ikan? Kami sangat membutuhkan pelatihan ini.",
    createdAt: "2026-07-09T11:20:00.000Z"
  },
  {
    id: "contact-2",
    name: "Zulfikar",
    email: "zulfikar.pkm@gmail.com",
    message: "Selamat siang. Saya ingin bertanya kapan batas waktu akhir pengumpulan berkas untuk seleksi inkubasi bisnis UTU 2026? Terima kasih banyak.",
    createdAt: "2026-07-10T02:45:00.000Z"
  }
];

export const INITIAL_METRICS: Metric[] = [
  {
    id: "m1",
    value: "60+",
    label: "Karya Inovasi",
    subtext: "Terdaftar dari 5 Fakultas Agro-Marine"
  },
  {
    id: "m2",
    value: "18",
    label: "Penghargaan Nasional",
    subtext: "Emas & Perak PIMNAS, WYIE, KMI Award"
  },
  {
    id: "m3",
    value: "Rp 150M+",
    label: "Dana Hibah Tersalurkan",
    subtext: "Belmawa Kemendikbud & Rektorat UTU"
  },
  {
    id: "m4",
    value: "2,400+",
    label: "Dampak Konsumen",
    subtext: "Mendukung ekonomi rakyat lokal Meulaboh"
  }
];

export const INITIAL_HIGHLIGHTS: ValueHighlight[] = [
  {
    id: "h1",
    title: "Ekologi Berkelanjutan (Green & Blue)",
    desc: "Setiap produk agro-marine didesain menggunakan bahan alami ramah lingkungan. Kami melestarikan pesisir Meulaboh melalui pemanfaatan limbah udang menjadi kitosan, alga mati menjadi pupuk cair, dan mangrove berkelanjutan.",
    iconName: "ecology"
  },
  {
    id: "h2",
    title: "Pemberdayaan Ekonomi Lokal",
    desc: "Kami bekerjasama langsung dengan para petani pala, nelayan kepiting bakau, dan pengrajin nipah lokal. Kami memastikan skema bagi hasil yang adil (fair trade) untuk mengangkat ekonomi pesisir Barat Aceh.",
    iconName: "economy"
  },
  {
    id: "h3",
    title: "Inkubasi Kepemimpinan Wirausaha",
    desc: "Kami membimbing mahasiswa dari merumuskan formula riset laboratorium hingga kemasan siap pasar, mengurus sertifikasi halal resmi, P-IRT, serta melatih kemampuan kepemimpinan bisnis mandiri.",
    iconName: "education"
  }
];

export const INITIAL_BUILDERS: Builder[] = [
  {
    id: "b1",
    name: "Muhammad Farhan",
    role: "Lead System Architect & IoT",
    major: "Teknologi Informasi (FT UTU)",
    impact: "Merancang arsitektur platform digital SeaGrow dan mengintegrasikan sensor IoT pemantauan pH tanah & suhu tambak agro-marine secara real-time.",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "b2",
    name: "Siti Mahera",
    role: "Marine Biotech & Processing Lead",
    major: "Akuakultur (FPIK UTU)",
    impact: "Meriset formulasi ekstraksi limbah cangkang udang vaname menjadi kitosan murni untuk bahan pengawet alami ikan ramah lingkungan bagi nelayan Meulaboh.",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "b3",
    name: "Rahmad Syahputra",
    role: "Agro-industrial Technology Lead",
    major: "Agroteknologi (FP UTU)",
    impact: "Mengembangkan riset penyulingan minyak atsiri pala kualitas ekspor serta menginisiasi produk inovasi teh celup mangrove bersama kelompok tani pesisir.",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "b4",
    name: "Cut dinda",
    role: "Agribusiness & Social Impact Lead",
    major: "Agribisnis (FP UTU)",
    impact: "Mengembangkan model rantai pasok pemasaran produk agro-marine kelompok tani kelapa & nipah binaan ke pasar digital.",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "b5",
    name: "Rina Lestari",
    role: "UI/UX & Creative Brand Strategist",
    major: "Ilmu Komunikasi (FISIP UTU)",
    impact: "Mendesain identitas visual, kemasan premium ramah lingkungan, serta memformulasikan strategi kampanye media sosial untuk mendongkrak penjualan produk agro-marine binaan.",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: "testi-1",
    name: "Bapak Syarifuddin",
    role: "Pemilik Apotek Sehat Mandiri Meulaboh",
    text: "Minyak pala premium dari SeaGrow UTU ini memiliki kualitas kemurnian yang sangat tinggi. Konsumen apotek kami sangat menyukai aromanya yang menenangkan untuk membantu tidur nyenyak.",
    product: "Minyak Pala Meulaboh Premium",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "testi-2",
    name: "Ibu Nurhayati",
    role: "Ketua Koperasi Wanita Bahari Aceh Barat",
    text: "Krupuk rumput laut kitosan rasanya sangat renyah dan gurih alami tanpa MSG kimia. Inovasi mahasiswa FPIK UTU ini sangat membantu diversifikasi pengolahan dan menaikkan pendapatan nelayan lokal.",
    product: "ChitoGlucan - Krupuk Rumput Laut",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "testi-3",
    name: "Bapak Arman",
    role: "Petani Sayur Hortikultura Alue Peunyareng",
    text: "Setelah menggunakan AlgaGrow dari ekstrak alga cokelat sargassum, hasil panen cabai merah dan sayuran kami melonjak hingga 40%. Tanah gambut kami pun menjadi jauh lebih subur alami.",
    product: "AlgaGrow - Pupuk Organik Cair",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "testi-4",
    name: "Sarah Melinda",
    role: "Pecinta Gaya Hidup Sehat & Kebugaran",
    text: "Teh daun mangrove RhizoTea rasanya sangat unik, harum, dan menyegarkan badan. Kandungan polifenol aktifnya sangat membantu mendetoksifikasi tubuh setelah seharian beraktivitas.",
    product: "RhizoTea - Teh Celup Daun Mangrove",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
  }
];

