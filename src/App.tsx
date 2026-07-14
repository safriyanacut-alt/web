import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, Layers, Check, ShoppingCart, HelpCircle, Mail, Phone, Instagram, Undo2, Redo2, Upload } from "lucide-react";

// Types & Initial Data
import { Product, Article, HomepageSettings, Order, CartItem, CollaborationSubmission, ContactSubmission, Metric, ValueHighlight, Builder, Testimonial } from "./types";
import { INITIAL_PRODUCTS, INITIAL_ARTICLES, DEFAULT_HOMEPAGE_SETTINGS, INITIAL_COLLABORATIONS, INITIAL_CONTACTS, INITIAL_METRICS, INITIAL_HIGHLIGHTS, INITIAL_BUILDERS, INITIAL_TESTIMONIALS } from "./data";

// Firebase Integration
import {
  syncSettings,
  syncProducts,
  syncArticles,
  syncOrders,
  syncCollaborations,
  syncContacts,
  syncMetrics,
  syncHighlights,
  syncBuilders,
  syncTestimonials,
  dbSaveSettings,
  dbSaveProduct,
  dbDeleteProduct,
  dbSaveArticle,
  dbDeleteArticle,
  dbSaveOrder,
  dbDeleteOrder,
  dbSaveCollaboration,
  dbDeleteCollaboration,
  dbSaveContact,
  dbDeleteContact,
  dbSaveMetric,
  dbSaveHighlight,
  dbSaveBuilder,
  dbSaveTestimonial,
  dbResetToDefaults,
  tryMigrateFromOldDatabase
} from "./lib/firebase";

import { compressAndResizeImage } from "./utils/image";

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marketplace from "./components/Marketplace";
import ProductDetailModal from "./components/ProductDetailModal";
import CartDrawer from "./components/CartDrawer";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/AdminDashboard";
import SubmitProduct from "./components/SubmitProduct";
import Articles from "./components/Articles";
import Impact from "./components/Impact";
import Contact from "./components/Contact";
import SeaGrowLogo from "./components/SeaGrowLogo";
import SearchModal from "./components/SearchModal";
import CollaborationHub from "./components/CollaborationHub";
import ProductFinder from "./components/ProductFinder";
import ConsumerTestimonials from "./components/ConsumerTestimonials";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>("home");
  const [submitSubTab, setSubmitSubTab] = useState<"form" | "kemitraan">("form");

  // Global Edit Mode (Zero-Code CMS) State
  const [isEditable, setIsEditable] = useState<boolean>(false);

  // Cart Drawer State
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Global Search State
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [sdgLogoUrl, setSdgLogoUrl] = useState<string>(() => {
    const saved = localStorage.getItem("seagrow_sdg_logo_url");
    return saved || "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Sustainable_Development_Goals.svg/1200px-Sustainable_Development_Goals.svg.png";
  });

  // Announcement local dismiss state based on text
  const [dismissedAnnouncementText, setDismissedAnnouncementText] = useState<string | null>(() => {
    return localStorage.getItem("seagrow_announcement_dismissed_text");
  });

  // Core Entity States synced with Local Storage
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("seagrow_products");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse products from local storage", e);
      }
    }
    return INITIAL_PRODUCTS;
  });

  const [articles, setArticles] = useState<Article[]>(() => {
    const saved = localStorage.getItem("seagrow_articles");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse articles from local storage", e);
      }
    }
    return INITIAL_ARTICLES;
  });

  const [settings, setSettings] = useState<HomepageSettings>(() => {
    const saved = localStorage.getItem("seagrow_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        let updated = false;
        // Automatically migrate old background settings to the gorgeous new UTU Agro-Marine background
        if (!parsed.heroBgImageUrl || parsed.heroBgImageUrl.includes("hero_nature_background")) {
          parsed.heroBgImageUrl = DEFAULT_HOMEPAGE_SETTINGS.heroBgImageUrl;
          parsed.showHeroBgImage = true;
          updated = true;
        }
        if (!parsed.heroBannerImages || parsed.heroBannerImages.length === 0) {
          parsed.heroBannerImages = DEFAULT_HOMEPAGE_SETTINGS.heroBannerImages;
          updated = true;
        }
        if (!parsed.logoImageUrl) {
          parsed.logoImageUrl = "/src/assets/images/seagrow_logo_1783702383518.jpg";
          updated = true;
        }
        // Force update contacts to the new requested details if they are the old defaults
        if (parsed.contactEmail === "seagrow@utu.ac.id" || parsed.contactEmail === "seagrow@gmail.com" || !parsed.contactEmail) {
          parsed.contactEmail = "seagrowinfo@gmail.com";
          updated = true;
        }
        if (parsed.contactInstagram === "@seagrow.utu" || !parsed.contactInstagram) {
          parsed.contactInstagram = "@seagrow.id";
          updated = true;
        }
        if (parsed.contactWhatsapp === "+6281234567890" || !parsed.contactWhatsapp) {
          parsed.contactWhatsapp = "082360371282";
          updated = true;
        }
        if (updated) {
          localStorage.setItem("seagrow_settings", JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse settings from local storage", e);
      }
    }
    return DEFAULT_HOMEPAGE_SETTINGS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("seagrow_orders");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse orders from local storage", e);
      }
    }
    return [];
  });

  const [collaborations, setCollaborations] = useState<CollaborationSubmission[]>(() => {
    const saved = localStorage.getItem("seagrow_collaborations");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_COLLABORATIONS;
  });

  const [contacts, setContacts] = useState<ContactSubmission[]>(() => {
    const saved = localStorage.getItem("seagrow_contacts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_CONTACTS;
  });

  // Shopping Cart States
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("seagrow_cart");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) { }
    }
    return [];
  });

  // Core CMS Lists & Testimonials States
  const [metrics, setMetrics] = useState<Metric[]>(() => {
    const saved = localStorage.getItem("seagrow_impact_metrics");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return INITIAL_METRICS;
  });

  const [highlights, setHighlights] = useState<ValueHighlight[]>(() => {
    const saved = localStorage.getItem("seagrow_impact_highlights");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return INITIAL_HIGHLIGHTS;
  });

  const [builders, setBuilders] = useState<Builder[]>(() => {
    const saved = localStorage.getItem("seagrow_impact_builders");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Builder[];
        const merged = [...parsed];
        INITIAL_BUILDERS.forEach((ib) => {
          if (!merged.some((b) => b.id === ib.id)) {
            merged.push(ib);
          }
        });
        return merged;
      } catch (e) { }
    }
    return INITIAL_BUILDERS;
  });

  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    const saved = localStorage.getItem("seagrow_testimonials");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return INITIAL_TESTIMONIALS;
  });

  // Local Storage Syncs for the lists
  useEffect(() => {
    localStorage.setItem("seagrow_impact_metrics", JSON.stringify(metrics));
  }, [metrics]);

  useEffect(() => {
    localStorage.setItem("seagrow_impact_highlights", JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem("seagrow_impact_builders", JSON.stringify(builders));
  }, [builders]);

  useEffect(() => {
    localStorage.setItem("seagrow_testimonials", JSON.stringify(testimonials));
  }, [testimonials]);

  // Active Detail Modal Product
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // CMS State Snapshot History (for Undo / Redo of all content)
  interface CMSState {
    settings: HomepageSettings;
    products: Product[];
    articles: Article[];
    metrics: Metric[];
    highlights: ValueHighlight[];
    builders: Builder[];
    testimonials: Testimonial[];
  }

  const [history, setHistory] = useState<CMSState[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Helper to record a new state snapshot for undo/redo
  const recordStateChange = (
    newSettings: HomepageSettings,
    newProducts: Product[],
    newArticles: Article[],
    newMetrics: Metric[] = metrics,
    newHighlights: ValueHighlight[] = highlights,
    newBuilders: Builder[] = builders,
    newTestimonials: Testimonial[] = testimonials
  ) => {
    const snapshot: CMSState = {
      settings: JSON.parse(JSON.stringify(newSettings)),
      products: JSON.parse(JSON.stringify(newProducts)),
      articles: JSON.parse(JSON.stringify(newArticles)),
      metrics: JSON.parse(JSON.stringify(newMetrics)),
      highlights: JSON.parse(JSON.stringify(newHighlights)),
      builders: JSON.parse(JSON.stringify(newBuilders)),
      testimonials: JSON.parse(JSON.stringify(newTestimonials))
    };
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, snapshot]);
    setHistoryIndex(newHistory.length);
  };

  // Initialize history once the initial data loads
  useEffect(() => {
    if (history.length === 0 && settings && products.length > 0 && articles.length > 0 && metrics.length > 0 && highlights.length > 0 && builders.length > 0 && testimonials.length > 0) {
      setHistory([{
        settings: JSON.parse(JSON.stringify(settings)),
        products: JSON.parse(JSON.stringify(products)),
        articles: JSON.parse(JSON.stringify(articles)),
        metrics: JSON.parse(JSON.stringify(metrics)),
        highlights: JSON.parse(JSON.stringify(highlights)),
        builders: JSON.parse(JSON.stringify(builders)),
        testimonials: JSON.parse(JSON.stringify(testimonials))
      }]);
      setHistoryIndex(0);
    }
  }, [settings, products, articles, metrics, highlights, builders, testimonials, history.length]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevState = history[prevIndex];
      const currentState = history[historyIndex];
      setHistoryIndex(prevIndex);

      // Restore settings
      if (JSON.stringify(prevState.settings) !== JSON.stringify(currentState.settings)) {
        setSettings(prevState.settings);
        dbSaveSettings(prevState.settings);
      }

      // Restore products
      const prevProdMap = new Map(prevState.products.map(p => [p.id, p]));
      const currProdMap = new Map(currentState.products.map(p => [p.id, p]));

      prevState.products.forEach(p => {
        const currP = currProdMap.get(p.id);
        if (!currP || JSON.stringify(currP) !== JSON.stringify(p)) {
          dbSaveProduct(p);
        }
      });
      currentState.products.forEach(p => {
        if (!prevProdMap.has(p.id)) {
          dbDeleteProduct(p.id);
        }
      });
      setProducts(prevState.products);

      // Restore articles
      const prevArtMap = new Map(prevState.articles.map(a => [a.id, a]));
      const currArtMap = new Map(currentState.articles.map(a => [a.id, a]));

      prevState.articles.forEach(a => {
        const currA = currArtMap.get(a.id);
        if (!currA || JSON.stringify(currA) !== JSON.stringify(a)) {
          dbSaveArticle(a);
        }
      });
      currentState.articles.forEach(a => {
        if (!prevArtMap.has(a.id)) {
          dbDeleteArticle(a.id);
        }
      });
      setArticles(prevState.articles);

      // Restore metrics
      if (JSON.stringify(prevState.metrics) !== JSON.stringify(currentState.metrics)) {
        setMetrics(prevState.metrics);
      }

      // Restore highlights
      if (JSON.stringify(prevState.highlights) !== JSON.stringify(currentState.highlights)) {
        setHighlights(prevState.highlights);
      }

      // Restore builders
      if (JSON.stringify(prevState.builders) !== JSON.stringify(currentState.builders)) {
        setBuilders(prevState.builders);
      }

      // Restore testimonials
      if (JSON.stringify(prevState.testimonials) !== JSON.stringify(currentState.testimonials)) {
        setTestimonials(prevState.testimonials);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextState = history[nextIndex];
      const currentState = history[historyIndex];
      setHistoryIndex(nextIndex);

      // Restore settings
      if (JSON.stringify(nextState.settings) !== JSON.stringify(currentState.settings)) {
        setSettings(nextState.settings);
        dbSaveSettings(nextState.settings);
      }

      // Restore products
      const nextProdMap = new Map(nextState.products.map(p => [p.id, p]));
      const currProdMap = new Map(currentState.products.map(p => [p.id, p]));

      nextState.products.forEach(p => {
        const currP = currProdMap.get(p.id);
        if (!currP || JSON.stringify(currP) !== JSON.stringify(p)) {
          dbSaveProduct(p);
        }
      });
      currentState.products.forEach(p => {
        if (!nextProdMap.has(p.id)) {
          dbDeleteProduct(p.id);
        }
      });
      setProducts(nextState.products);

      // Restore articles
      const nextArtMap = new Map(nextState.articles.map(a => [a.id, a]));
      const currArtMap = new Map(currentState.articles.map(a => [a.id, a]));

      nextState.articles.forEach(a => {
        const currA = currArtMap.get(a.id);
        if (!currA || JSON.stringify(currA) !== JSON.stringify(a)) {
          dbSaveArticle(a);
        }
      });
      currentState.articles.forEach(a => {
        if (!nextArtMap.has(a.id)) {
          dbDeleteArticle(a.id);
        }
      });
      setArticles(nextState.articles);

      // Restore metrics
      if (JSON.stringify(nextState.metrics) !== JSON.stringify(currentState.metrics)) {
        setMetrics(nextState.metrics);
      }

      // Restore highlights
      if (JSON.stringify(nextState.highlights) !== JSON.stringify(currentState.highlights)) {
        setHighlights(nextState.highlights);
      }

      // Restore builders
      if (JSON.stringify(nextState.builders) !== JSON.stringify(currentState.builders)) {
        setBuilders(nextState.builders);
      }

      // Restore testimonials
      if (JSON.stringify(nextState.testimonials) !== JSON.stringify(currentState.testimonials)) {
        setTestimonials(nextState.testimonials);
      }
    }
  };

  // Keyboard shortcut listener for Ctrl+Z and Ctrl+Y (or Ctrl+Shift+Z)
  useEffect(() => {
    if (!isEditable) return;

    const handleUndoRedoShortcuts = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "z")
      ) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleUndoRedoShortcuts);
    return () => window.removeEventListener("keydown", handleUndoRedoShortcuts);
  }, [isEditable, historyIndex, history]);

  // Migration State for previous database
  const [migrationStatus, setMigrationStatus] = useState<{
    migrating: boolean;
    success: boolean | null;
    count: number;
    error: string | null;
  }>({
    migrating: false,
    success: null,
    count: 0,
    error: null,
  });

  const handleMigrateOldDatabase = async (isManual = false) => {
    setMigrationStatus({ migrating: true, success: null, count: 0, error: null });
    const res = await tryMigrateFromOldDatabase();
    if (res.success) {
      setMigrationStatus({
        migrating: false,
        success: true,
        count: res.count || 0,
        error: null,
      });
      localStorage.setItem("seagrow_old_db_migrated", "true");
      if (isManual) {
        alert(`Berhasil! ${res.count} data artikel/produk berhasil dipulihkan dari database lama ke database baru.`);
        window.location.reload();
      }
    } else {
      setMigrationStatus({
        migrating: false,
        success: false,
        count: 0,
        error: res.error,
      });
      if (isManual) {
        alert(`Gagal memulihkan data: ${res.error}`);
      }
    }
  };

  // Run automatic migration on boot has been disabled to prevent overwriting modified data.
  // Developers can still manually restore data anytime using the "Restore Data Lama" button in CMS mode.

  // Real-time Firebase Sync
  useEffect(() => {
    const unsubSettings = syncSettings((syncedSettings) => {
      let updated = false;
      const copy = { ...syncedSettings };
      if (copy.contactEmail === "seagrow@utu.ac.id" || copy.contactEmail === "seagrow@gmail.com" || !copy.contactEmail) {
        copy.contactEmail = "seagrowinfo@gmail.com";
        updated = true;
      }
      if (copy.contactInstagram === "@seagrow.utu" || copy.contactInstagram === "seagrow.id" || !copy.contactInstagram) {
        copy.contactInstagram = "@seagrow.id";
        updated = true;
      }
      if (copy.contactWhatsapp === "+6281234567890" || !copy.contactWhatsapp) {
        copy.contactWhatsapp = "082360371282";
        updated = true;
      }
      if (updated) {
        dbSaveSettings(copy);
      }
      setSettings(copy);
      if (copy.sdgLogoUrl) {
        setSdgLogoUrl(copy.sdgLogoUrl);
      }
    }, DEFAULT_HOMEPAGE_SETTINGS);
    const unsubProducts = syncProducts(setProducts, INITIAL_PRODUCTS);
    const unsubArticles = syncArticles(setArticles, INITIAL_ARTICLES);
    const unsubOrders = syncOrders(setOrders);
    const unsubCollabs = syncCollaborations(setCollaborations, INITIAL_COLLABORATIONS);
    const unsubContacts = syncContacts(setContacts, INITIAL_CONTACTS);
    const unsubMetrics = syncMetrics(setMetrics, INITIAL_METRICS);
    const unsubHighlights = syncHighlights(setHighlights, INITIAL_HIGHLIGHTS);
    const unsubBuilders = syncBuilders(setBuilders, INITIAL_BUILDERS);
    const unsubTestimonials = syncTestimonials(setTestimonials, INITIAL_TESTIMONIALS);

    return () => {
      unsubSettings();
      unsubProducts();
      unsubArticles();
      unsubOrders();
      unsubCollabs();
      unsubContacts();
      unsubMetrics();
      unsubHighlights();
      unsubBuilders();
      unsubTestimonials();
    };
  }, []);

  const handleUpdateSettings = (newSettings: HomepageSettings) => {
    setSettings(newSettings);
    dbSaveSettings(newSettings);
    recordStateChange(newSettings, products, articles);
  };

  // Sync state to local storage when changed (acts as offline cache fallback)
  useEffect(() => {
    localStorage.setItem("seagrow_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("seagrow_articles", JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    localStorage.setItem("seagrow_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const handleSettingsUpdate = () => {
      const saved = localStorage.getItem("seagrow_settings");
      if (saved) {
        try {
          setSettings(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse settings", e);
        }
      }
    };
    window.addEventListener("seagrow_settings_updated", handleSettingsUpdate);
    return () => {
      window.removeEventListener("seagrow_settings_updated", handleSettingsUpdate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("seagrow_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("seagrow_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("seagrow_collaborations", JSON.stringify(collaborations));
  }, [collaborations]);

  useEffect(() => {
    localStorage.setItem("seagrow_contacts", JSON.stringify(contacts));
  }, [contacts]);

  // Submission helpers
  const handleAddCollaboration = (collab: Omit<CollaborationSubmission, "id" | "createdAt">) => {
    const newCollab: CollaborationSubmission = {
      ...collab,
      id: "collab-" + Date.now(),
      createdAt: new Date().toISOString()
    };
    setCollaborations((prev) => [newCollab, ...prev]);
    dbSaveCollaboration(newCollab);
  };

  const handleDeleteCollaboration = (id: string) => {
    setCollaborations((prev) => prev.filter((c) => c.id !== id));
    dbDeleteCollaboration(id);
  };

  const handleAddContact = (contact: Omit<ContactSubmission, "id" | "createdAt">) => {
    const newContact: ContactSubmission = {
      ...contact,
      id: "contact-" + Date.now(),
      createdAt: new Date().toISOString()
    };
    setContacts((prev) => [newContact, ...prev]);
    dbSaveContact(newContact);
  };

  const handleDeleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    dbDeleteContact(id);
  };

  // Listen for Ctrl+K or Cmd+K keyboard shortcut to open search modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handler Actions
  const handleAddProduct = (newProd: Product) => {
    const nextProducts = [newProd, ...products];
    setProducts(nextProducts);
    dbSaveProduct(newProd);
    recordStateChange(settings, nextProducts, articles);
  };

  const handleUpdateProduct = (updatedProd: Product) => {
    const nextProducts = products.map((p) => (p.id === updatedProd.id ? updatedProd : p));
    setProducts(nextProducts);
    if (selectedProduct && selectedProduct.id === updatedProd.id) {
      setSelectedProduct(updatedProd);
    }
    dbSaveProduct(updatedProd);
    recordStateChange(settings, nextProducts, articles);
  };

  const handleDeleteProduct = (id: string) => {
    const nextProducts = products.filter((p) => p.id !== id);
    setProducts(nextProducts);
    if (selectedProduct && selectedProduct.id === id) {
      setSelectedProduct(null);
    }
    dbDeleteProduct(id);
    recordStateChange(settings, nextProducts, articles);
  };

  const handleAddArticle = (newArt: Article) => {
    const nextArticles = [newArt, ...articles];
    setArticles(nextArticles);
    dbSaveArticle(newArt);
    recordStateChange(settings, products, nextArticles);
  };

  const handleUpdateArticle = (updatedArt: Article) => {
    const nextArticles = articles.map((a) => (a.id === updatedArt.id ? updatedArt : a));
    setArticles(nextArticles);
    dbSaveArticle(updatedArt);
    recordStateChange(settings, products, nextArticles);
  };

  const handleDeleteArticle = (id: string) => {
    const nextArticles = articles.filter((a) => a.id !== id);
    setArticles(nextArticles);
    dbDeleteArticle(id);
    recordStateChange(settings, products, nextArticles);
  };

  const handleUpdateMetrics = (newMetrics: Metric[]) => {
    setMetrics(newMetrics);
    newMetrics.forEach((m) => dbSaveMetric(m));
    recordStateChange(settings, products, articles, newMetrics, highlights, builders, testimonials);
  };

  const handleUpdateHighlights = (newHighlights: ValueHighlight[]) => {
    setHighlights(newHighlights);
    newHighlights.forEach((h) => dbSaveHighlight(h));
    recordStateChange(settings, products, articles, metrics, newHighlights, builders, testimonials);
  };

  const handleUpdateBuilders = (newBuilders: Builder[]) => {
    setBuilders(newBuilders);
    newBuilders.forEach((b) => dbSaveBuilder(b));
    recordStateChange(settings, products, articles, metrics, highlights, newBuilders, testimonials);
  };

  const handleUpdateTestimonials = (newTestimonials: Testimonial[]) => {
    setTestimonials(newTestimonials);
    newTestimonials.forEach((t) => dbSaveTestimonial(t));
    recordStateChange(settings, products, articles, metrics, highlights, builders, newTestimonials);
  };

  const handleAddOrder = (newOrder: Order) => {
    setOrders([newOrder, ...orders]);
    dbSaveOrder(newOrder);
  };

  const handleUpdateOrder = (updatedOrder: Order) => {
    setOrders(orders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    dbSaveOrder(updatedOrder);
  };

  const handleDeleteOrder = (id: string) => {
    setOrders(orders.filter((o) => o.id !== id));
    dbDeleteOrder(id);
  };

  // Cart Operations
  const handleAddToCart = (product: Product) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    // Show quick confirmation
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    setCart(
      cart.map((item) =>
        item.product.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Reset to default seed data (extremely friendly testing feature)
  const handleResetToDefaults = async () => {
    if (
      confirm(
        "Apakah Anda yakin ingin mengembalikan seluruh website, produk, dan artikel ke data bawaan secara GLOBAL di Firebase Database?"
      )
    ) {
      try {
        await dbResetToDefaults(
          INITIAL_PRODUCTS,
          INITIAL_ARTICLES,
          DEFAULT_HOMEPAGE_SETTINGS,
          INITIAL_COLLABORATIONS,
          INITIAL_CONTACTS,
          INITIAL_METRICS,
          INITIAL_HIGHLIGHTS,
          INITIAL_BUILDERS,
          INITIAL_TESTIMONIALS
        );

        localStorage.removeItem("seagrow_products");
        localStorage.removeItem("seagrow_articles");
        localStorage.removeItem("seagrow_settings");
        localStorage.removeItem("seagrow_orders");
        localStorage.removeItem("seagrow_cart");
        localStorage.removeItem("seagrow_impact_metrics");
        localStorage.removeItem("seagrow_impact_highlights");
        localStorage.removeItem("seagrow_impact_builders");
        localStorage.removeItem("seagrow_testimonials");
        localStorage.removeItem("seagrow_collaborations");
        localStorage.removeItem("seagrow_contacts");

        setMetrics(INITIAL_METRICS);
        setHighlights(INITIAL_HIGHLIGHTS);
        setBuilders(INITIAL_BUILDERS);
        setTestimonials(INITIAL_TESTIMONIALS);

        setCart([]);
        setIsEditable(false);
        setActiveTab("home");
        alert("Platform berhasil di-reset secara global di database Firebase!");
      } catch (e) {
        alert("Gagal melakukan reset database: " + (e instanceof Error ? e.message : String(e)));
      }
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col relative selection:bg-emerald-100 selection:text-emerald-950">
      
      {/* 🛠️ Floating Live CMS Banner at the top of the entire website */}
      {isEditable && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 text-white text-xs py-2.5 px-4 sticky top-0 z-50 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-black">
              <Sparkles size={14} className="text-amber-300 fill-amber-300 animate-pulse" />
              <span>CMS Mode Aktif: Klik teks mana saja pada web untuk mengedit!</span>
            </div>
            <div className="flex items-center gap-3">
              {/* Undo & Redo CMS Controls */}
              <div className="flex items-center gap-1.5 border-r border-white/20 pr-3 mr-1">
                <button
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className={`flex items-center gap-1 px-2 py-1 rounded font-black text-[10px] transition-all cursor-pointer ${
                    historyIndex > 0
                      ? "bg-white text-emerald-800 shadow-sm"
                      : "bg-white/10 text-white/40 cursor-not-allowed"
                  }`}
                  title="Batalkan perubahan (Undo) - Ctrl+Z"
                >
                  <Undo2 size={11} />
                  <span>Undo</span>
                </button>
                <button
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className={`flex items-center gap-1 px-2 py-1 rounded font-black text-[10px] transition-all cursor-pointer ${
                    historyIndex < history.length - 1
                      ? "bg-white text-emerald-800 shadow-sm"
                      : "bg-white/10 text-white/40 cursor-not-allowed"
                  }`}
                  title="Kembalikan perubahan (Redo) - Ctrl+Y"
                >
                  <Redo2 size={11} />
                  <span>Redo</span>
                </button>
              </div>

              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase">
                Perubahan Disimpan Instan
              </span>
              <button
                onClick={() => handleMigrateOldDatabase(true)}
                disabled={migrationStatus.migrating}
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-2.5 py-1 rounded-md text-[10px] shadow-xs cursor-pointer transition-colors"
                title="Pulihkan seluruh artikel & produk yang sudah Anda buat sebelumnya dari database lama"
              >
                <RefreshCw size={10} className={migrationStatus.migrating ? "animate-spin" : ""} />
                {migrationStatus.migrating ? "Memulihkan..." : "🔄 Restore Data Lama"}
              </button>
              <button
                onClick={handleResetToDefaults}
                className="flex items-center gap-1 bg-white hover:bg-rose-50 text-emerald-800 hover:text-rose-700 font-black px-2.5 py-1 rounded-md text-[10px] shadow-xs cursor-pointer transition-colors"
                title="Kembalikan semua teks & produk ke bawaan"
              >
                <RefreshCw size={10} /> Reset ke Data Bawaan
              </button>
            </div>
          </div>
        </div>
      )}
           {/* Global Announcement Banner from SeaGrow Administrator */}
      {settings.showAnnouncement && settings.announcement && dismissedAnnouncementText !== settings.announcement && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs py-2 px-4 border-b border-amber-600/20 text-center flex items-center justify-center gap-2 relative transition-all">
          <span className="bg-amber-950 text-white text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 font-extrabold shadow-sm">
            INFO UTU
          </span>
          <span 
            className={`font-semibold ${isEditable ? "cursor-pointer hover:underline bg-white/20 px-1 rounded transition-all" : ""}`}
            onClick={() => {
               if (isEditable) {
                 const val = prompt("Edit Pengumuman Global:", settings.announcement);
                 if (val !== null) {
                   handleUpdateSettings({ ...settings, announcement: val });
                   // Reset dismiss for everyone
                   setDismissedAnnouncementText("");
                   localStorage.removeItem("seagrow_announcement_dismissed_text");
                 }
               }
             }}
          >
            {settings.announcement}
          </span>
          <button 
            onClick={() => {
              if (isEditable) {
                if (confirm("Apakah Anda ingin menyembunyikan pengumuman ini secara GLOBAL untuk seluruh pengunjung? \n\n(Klik 'OK' untuk Global, klik 'Batal' untuk menyembunyikan hanya di perangkat Anda)")) {
                  handleUpdateSettings({ ...settings, showAnnouncement: false });
                } else {
                  setDismissedAnnouncementText(settings.announcement || "");
                  localStorage.setItem("seagrow_announcement_dismissed_text", settings.announcement || "");
                }
              } else {
                setDismissedAnnouncementText(settings.announcement || "");
                localStorage.setItem("seagrow_announcement_dismissed_text", settings.announcement || "");
              }
            }}
            className="text-[9px] hover:text-rose-800 bg-amber-950/10 hover:bg-amber-950/20 px-2 py-0.5 rounded font-black ml-2 cursor-pointer uppercase tracking-widest shrink-0 transition-colors border border-amber-950/10"
            title="Sembunyikan Pengumuman"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        isEditable={isEditable}
        setIsEditable={setIsEditable}
        onOpenSearch={() => setIsSearchOpen(true)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        submitSubTab={submitSubTab}
        setSubmitSubTab={setSubmitSubTab}
      />

      {/* Active Tab View Router */}
      <main className="flex-1">
        {activeTab === "home" && (
          <div className="space-y-0">
            {/* Hero Section */}
            <Hero
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              isEditable={isEditable}
              onExplore={() => setActiveTab("marketplace")}
              onSubmitProduct={() => {
                setActiveTab("submit");
                setSubmitSubTab("form");
              }}
              products={products}
              onSelectProduct={setSelectedProduct}
              onUpdateProduct={handleUpdateProduct}
              articles={articles}
              onUpdateArticle={handleUpdateArticle}
            />
            {/* Interactive Product Recommendation & Focus Finder */}
            <ProductFinder
              products={products}
              onSelectProduct={setSelectedProduct}
            />
            {/* Dampak Kami Section */}
            <Impact
              isEditable={isEditable}
              metrics={metrics}
              onUpdateMetrics={handleUpdateMetrics}
              highlights={highlights}
              onUpdateHighlights={handleUpdateHighlights}
              builders={builders}
              onUpdateBuilders={handleUpdateBuilders}
            />
          </div>
        )}

        {activeTab === "marketplace" && (
          <div className="space-y-0">
            <Marketplace
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddToCart={handleAddToCart}
              onSelectProduct={setSelectedProduct}
              isEditable={isEditable}
              onOpenSubmitForm={() => {
                setActiveTab("submit");
                setSubmitSubTab("form");
              }}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />

            {/* Testimonial Konsumen / Consumer & Partner Satisfaction Section */}
            <ConsumerTestimonials
              isEditable={isEditable}
              products={products}
              onSelectProduct={setSelectedProduct}
              testimonials={testimonials}
              onUpdateTestimonials={handleUpdateTestimonials}
            />
          </div>
        )}

        {activeTab === "submit" && (
          <SubmitProduct
            onAddProduct={handleAddProduct}
            onNavigateToTab={setActiveTab}
            products={products}
            onSelectProduct={setSelectedProduct}
            onAddCollaboration={handleAddCollaboration}
            initialSubTab={submitSubTab}
            onSubTabChange={setSubmitSubTab}
          />
        )}

        {activeTab === "dashboard" && (
          <Dashboard
            products={products}
            orders={orders}
            onUpdateProduct={handleUpdateProduct}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            onDeleteProduct={handleDeleteProduct}
            isEditable={isEditable}
            onSelectProduct={setSelectedProduct}
            onOpenSubmitForm={() => {
              setActiveTab("submit");
              setSubmitSubTab("form");
            }}
          />
        )}

        {activeTab === "admin" && (
          <AdminDashboard
            products={products}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            collaborations={collaborations}
            onDeleteCollaboration={handleDeleteCollaboration}
            contacts={contacts}
            onDeleteContact={handleDeleteContact}
            isEditable={isEditable}
            onSelectProduct={setSelectedProduct}
            orders={orders}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        )}

        {activeTab === "articles" && (
          <Articles
            articles={articles}
            onAddArticle={handleAddArticle}
            onUpdateArticle={handleUpdateArticle}
            onDeleteArticle={handleDeleteArticle}
            isEditable={isEditable}
            selectedArticleId={selectedArticleId}
            onClearSelectedArticleId={() => setSelectedArticleId(null)}
          />
        )}

        {activeTab === "dampak" && (
          <Impact
            isEditable={isEditable}
            metrics={metrics}
            onUpdateMetrics={handleUpdateMetrics}
            highlights={highlights}
            onUpdateHighlights={handleUpdateHighlights}
            builders={builders}
            onUpdateBuilders={handleUpdateBuilders}
          />
        )}

        {activeTab === "contact" && (
          <Contact
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            isEditable={isEditable}
            onAddContact={handleAddContact}
          />
        )}
      </main>

      {/* Global Search Dialog Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={products}
        articles={articles}
        onSelectProduct={(product) => setSelectedProduct(product)}
        onSelectArticle={(articleId) => {
          setSelectedArticleId(articleId);
          setActiveTab("articles");
        }}
      />

      {/* Global Product Detail Modal (Overlaid) */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onUpdateProduct={handleUpdateProduct}
        onAddToCart={handleAddToCart}
        onDeleteProduct={handleDeleteProduct}
        isEditable={isEditable || activeTab === "admin" || activeTab === "dashboard"}
      />

      {/* Shopping Cart Drawer Overlay */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onAddOrder={handleAddOrder}
        settings={settings}
      />

      {/* Footer Branding Area */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex flex-col items-center justify-center gap-6">
            
            {/* Logo Container with spacious side padding & margin */}
            <div className="w-full max-w-2xl mx-auto px-6 py-4 sm:px-8 bg-slate-950/40 backdrop-blur-xs rounded-2xl border border-slate-800/80 shadow-inner flex items-center justify-center gap-6 sm:gap-8 flex-wrap">
              {/* SeaGrow Logo with row layout */}
              <div className="flex items-center justify-center py-1">
                <SeaGrowLogo size={42} subtextClass="text-[8px] text-slate-400" isEditable={isEditable} settings={settings} onUpdateSettings={handleUpdateSettings} layout="row" showSubtitle={false} />
              </div>
              
              {/* Clean decorative divider */}
              <div className="h-10 w-px bg-slate-800 hidden sm:block"></div>
              
              {/* SDG Wheel Logo matching user's exact uploaded design */}
              <div className="flex items-center gap-4">
                <div 
                  className={`flex items-center justify-center bg-white p-2 rounded-full border border-slate-700/50 shadow-md w-14 h-14 sm:w-16 sm:h-16 shrink-0 relative overflow-hidden transition-all duration-300 group/sdg ${isEditable ? 'cursor-pointer hover:scale-105 border-emerald-500 hover:border-emerald-400' : 'hover:scale-105'}`}
                  title={isEditable ? "Klik untuk ganti logo SDGs dari laptop" : "Sustainable Development Goals Wheel Logo"}
                  onClick={() => {
                    if (isEditable) {
                      document.getElementById("sdg-logo-upload")?.click();
                    }
                  }}
                >
                  <img 
                    src={sdgLogoUrl} 
                    alt="Sustainable Development Goals Wheel Logo"
                    className="h-full w-full object-contain"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (sdgLogoUrl === "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Sustainable_Development_Goals.svg/1200px-Sustainable_Development_Goals.svg.png") {
                        // Failover to secondary highly stable official UN hosting
                        setSdgLogoUrl("https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/SDG-Wheel_Transparent-WEB.png");
                      } else if (sdgLogoUrl === "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/SDG-Wheel_Transparent-WEB.png") {
                        // Failover to tertiary raw Github user content hosting
                        setSdgLogoUrl("https://raw.githubusercontent.com/open-sdg/open-sdg/master/docs/assets/img/sdg-wheel.png");
                      }
                    }}
                  />
                  {isEditable && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover/sdg:opacity-100 transition-opacity duration-200">
                      <Upload size={14} className="text-emerald-400" />
                      <span className="text-[6px] text-white font-extrabold tracking-wide uppercase mt-0.5">UPLOAD</span>
                    </div>
                  )}
                  {isEditable && (
                    <input
                      type="file"
                      id="sdg-logo-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const compressed = await compressAndResizeImage(file, 400, 400, 0.8);
                            setSdgLogoUrl(compressed);
                            localStorage.setItem("seagrow_sdg_logo_url", compressed);
                            handleUpdateSettings({
                              ...settings,
                              sdgLogoUrl: compressed
                            });
                          } catch (err) {
                            alert(err instanceof Error ? err.message : "Gagal memproses gambar.");
                          }
                        }
                      }}
                    />
                  )}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-extrabold text-slate-200 tracking-wider">SDGs</span>
                  <span className="text-[8px] text-slate-400 font-bold tracking-widest uppercase">COLLABORATOR</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed mt-1">
              Wadah Pertumbuhan Kewirausahaan Agro-Marine Mahasiswa Universitas Teuku Umar Meulaboh, Aceh Barat.
            </p>
          </div>

          {/* Contact Details Footer Bar */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-bold py-2">
            <a 
              href={`mailto:${settings.contactEmail || "seagrowinfo@gmail.com"}`}
              className="flex items-center gap-2 hover:text-emerald-400 text-slate-300 transition-colors bg-slate-850 px-4 py-2 rounded-2xl border border-slate-800 shadow-2xs"
              title="Kirim Email"
            >
              <Mail size={14} className="text-emerald-500" />
              <span>{settings.contactEmail || "seagrowinfo@gmail.com"}</span>
            </a>
            
            <a 
              href="https://www.instagram.com/seagrow.id/"
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-emerald-400 text-slate-300 transition-colors bg-slate-850 px-4 py-2 rounded-2xl border border-slate-800 shadow-2xs"
              title="Kunjungi Instagram"
            >
              <Instagram size={14} className="text-pink-550" />
              <span>{settings.contactInstagram || "@seagrow.id"}</span>
            </a>
            
            <a 
              href="https://wa.me/6282360371282" 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-emerald-400 text-slate-300 transition-colors bg-slate-850 px-4 py-2 rounded-2xl border border-slate-800 shadow-2xs"
              title="WhatsApp Admin"
            >
              <Phone size={14} className="text-emerald-400" />
              <span>{settings.contactWhatsapp || "082360371282"}</span>
            </a>
          </div>
          
          <div className="border-t border-slate-800/80 pt-6 text-[10px] uppercase font-bold tracking-widest text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span>© 2026 SeaGrow UTU. All Rights Reserved.</span>
            <span>Created with zero coding CMS live editor</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
