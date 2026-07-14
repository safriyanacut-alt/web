export type ProductStatus = "Ready Stock" | "Pre-Order" | "Pending";

export type BadgeType = "Juara Nasional" | "Gold Medal" | "Silver Medal" | "Finalis" | "Peserta Kompetisi" | "none" | (string & {});

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  status: ProductStatus;
  makerName: string;
  makerMajor: string;
  description: string;
  impact: string; // Social and Eco Impact
  origin: string; // Asal kegiatan pengembangan produk (e.g., Lomba PKM, PMW UTU)
  fundingSource: string; // Sumber pendanaan (e.g., Hibah Belmawa, Kampus)
  awards: string[]; // Riwayat lomba/prestasi
  badge: BadgeType;
  imageUrl: string;
  sales: number;
  views: number;
  createdAt: string;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: "Agro-Marine" | "Kewirausahaan" | "Cerita Komunitas";
  date: string;
  author: string;
  imageUrl: string;
  readTime: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: "QRIS" | "COD";
  items: OrderItem[];
  totalAmount: number;
  status: "Tertunda" | "Diproses" | "Dikirim" | "Selesai";
  createdAt: string;
}

export interface HomepageSettings {
  heroTitle: string;
  heroSubtitle: string;
  ctaTextPrimary: string;
  ctaTextSecondary: string;
  philosophyTagline: string;
  philosophySea: string;
  philosophyGrowPlant: string;
  philosophyGrowDevelop: string;
  contactEmail: string;
  contactInstagram: string;
  contactWhatsapp: string;
  contactAddress: string;
  brandName: string;
  brandSubtitle: string;
  logoImageUrl: string;
  heroImageUrl: string;
  showHeroImage: boolean;
  heroBgImageUrl?: string;
  showHeroBgImage?: boolean;
  heroBannerImages?: string[];
  announcement?: string;
  showAnnouncement?: boolean;
  slideInnovators?: SlideInnovator[];
  qrisBarcodeUrl?: string;
  buildersTitle?: string;
  buildersSubtitle?: string;
  sdgLogoUrl?: string;
}

export interface SlideInnovator {
  name: string;
  major: string;
  productName: string;
  role: string;
  impact: string;
  badge?: string;
  iconName?: string;
}

export interface CollaborationSubmission {
  id: string;
  name: string;
  org: string;
  contact: string;
  message: string;
  role: "producer" | "buyer" | "innovator";
  optionLabel: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Metric {
  id: string;
  value: string;
  label: string;
  subtext: string;
}

export interface ValueHighlight {
  id: string;
  title: string;
  desc: string;
  iconName: "ecology" | "economy" | "education";
}

export interface Builder {
  id: string;
  name: string;
  role: string;
  major: string;
  impact: string;
  avatarUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  product: string;
  rating: number;
  avatarUrl: string;
}

