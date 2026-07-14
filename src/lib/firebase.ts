import { initializeApp, getApps } from "firebase/app";
import {
  initializeFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  deleteDoc,
  writeBatch,
  getDocs
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";
import { Product, Article, HomepageSettings, Order, CollaborationSubmission, ContactSubmission, Metric, ValueHighlight, Builder, Testimonial } from "../types";

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific databaseId
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
}, firebaseConfig.firestoreDatabaseId);

// Initialize Auth
export const auth = getAuth(app);

// Operational Error Enums and Interfaces as required by the Firebase Integration Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Real-time synchronization functions

export function syncSettings(onUpdate: (settings: HomepageSettings) => void, initialDefault: HomepageSettings) {
  const docRef = doc(db, "settings", "global");
  return onSnapshot(docRef, async (snapshot) => {
    if (snapshot.exists()) {
      onUpdate(snapshot.data() as HomepageSettings);
    } else {
      // Initialize with default
      try {
        await setDoc(docRef, initialDefault);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "settings/global");
      }
    }
  }, (err) => {
    console.error("Error syncing settings:", err);
    handleFirestoreError(err, OperationType.GET, "settings/global");
  });
}

export function syncProducts(onUpdate: (products: Product[]) => void, initialDefaults: Product[]) {
  const colRef = collection(db, "products");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: Product[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Product);
      });
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((p) => {
          const dRef = doc(db, "products", p.id);
          batch.set(dRef, p);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed products", e);
        handleFirestoreError(e, OperationType.WRITE, "products");
      }
    }
  }, (err) => {
    console.error("Error syncing products:", err);
    handleFirestoreError(err, OperationType.LIST, "products");
  });
}

export function syncArticles(onUpdate: (articles: Article[]) => void, initialDefaults: Article[]) {
  const colRef = collection(db, "articles");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: Article[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Article);
      });
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((a) => {
          const dRef = doc(db, "articles", a.id);
          batch.set(dRef, a);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed articles", e);
        handleFirestoreError(e, OperationType.WRITE, "articles");
      }
    }
  }, (err) => {
    console.error("Error syncing articles:", err);
    handleFirestoreError(err, OperationType.LIST, "articles");
  });
}

export function syncOrders(onUpdate: (orders: Order[]) => void) {
  const colRef = collection(db, "orders");
  return onSnapshot(colRef, (snapshot) => {
    const list: Order[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as Order);
    });
    // Sort by date descending
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    onUpdate(list);
  }, (err) => {
    console.error("Error syncing orders:", err);
    handleFirestoreError(err, OperationType.LIST, "orders");
  });
}

export function syncCollaborations(onUpdate: (collabs: CollaborationSubmission[]) => void, initialDefaults: CollaborationSubmission[]) {
  const colRef = collection(db, "collaborations");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: CollaborationSubmission[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as CollaborationSubmission);
      });
      // Sort by date descending
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((c) => {
          const dRef = doc(db, "collaborations", c.id);
          batch.set(dRef, c);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed collaborations", e);
        handleFirestoreError(e, OperationType.WRITE, "collaborations");
      }
    }
  }, (err) => {
    console.error("Error syncing collaborations:", err);
    handleFirestoreError(err, OperationType.LIST, "collaborations");
  });
}

export function syncContacts(onUpdate: (contacts: ContactSubmission[]) => void, initialDefaults: ContactSubmission[]) {
  const colRef = collection(db, "contacts");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: ContactSubmission[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as ContactSubmission);
      });
      // Sort by date descending
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((c) => {
          const dRef = doc(db, "contacts", c.id);
          batch.set(dRef, c);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed contacts", e);
        handleFirestoreError(e, OperationType.WRITE, "contacts");
      }
    }
  }, (err) => {
    console.error("Error syncing contacts:", err);
    handleFirestoreError(err, OperationType.LIST, "contacts");
  });
}

export function syncMetrics(onUpdate: (metrics: Metric[]) => void, initialDefaults: Metric[]) {
  const colRef = collection(db, "metrics");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: Metric[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Metric);
      });
      list.sort((a, b) => a.id.localeCompare(b.id));
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((m) => {
          const dRef = doc(db, "metrics", m.id);
          batch.set(dRef, m);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed metrics", e);
        handleFirestoreError(e, OperationType.WRITE, "metrics");
      }
    }
  }, (err) => {
    console.error("Error syncing metrics:", err);
    handleFirestoreError(err, OperationType.LIST, "metrics");
  });
}

export function syncHighlights(onUpdate: (highlights: ValueHighlight[]) => void, initialDefaults: ValueHighlight[]) {
  const colRef = collection(db, "highlights");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: ValueHighlight[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as ValueHighlight);
      });
      list.sort((a, b) => a.id.localeCompare(b.id));
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((h) => {
          const dRef = doc(db, "highlights", h.id);
          batch.set(dRef, h);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed highlights", e);
        handleFirestoreError(e, OperationType.WRITE, "highlights");
      }
    }
  }, (err) => {
    console.error("Error syncing highlights:", err);
    handleFirestoreError(err, OperationType.LIST, "highlights");
  });
}

export function syncBuilders(onUpdate: (builders: Builder[]) => void, initialDefaults: Builder[]) {
  const colRef = collection(db, "builders");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: Builder[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Builder);
      });
      list.sort((a, b) => a.id.localeCompare(b.id));
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((b) => {
          const dRef = doc(db, "builders", b.id);
          batch.set(dRef, b);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed builders", e);
        handleFirestoreError(e, OperationType.WRITE, "builders");
      }
    }
  }, (err) => {
    console.error("Error syncing builders:", err);
    handleFirestoreError(err, OperationType.LIST, "builders");
  });
}

export function syncTestimonials(onUpdate: (testimonials: Testimonial[]) => void, initialDefaults: Testimonial[]) {
  const colRef = collection(db, "testimonials");
  return onSnapshot(colRef, async (snapshot) => {
    if (!snapshot.empty) {
      const list: Testimonial[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Testimonial);
      });
      list.sort((a, b) => a.id.localeCompare(b.id));
      onUpdate(list);
    } else {
      try {
        const batch = writeBatch(db);
        initialDefaults.forEach((t) => {
          const dRef = doc(db, "testimonials", t.id);
          batch.set(dRef, t);
        });
        await batch.commit();
      } catch (e) {
        console.error("Failed to seed testimonials", e);
        handleFirestoreError(e, OperationType.WRITE, "testimonials");
      }
    }
  }, (err) => {
    console.error("Error syncing testimonials:", err);
    handleFirestoreError(err, OperationType.LIST, "testimonials");
  });
}

// Write operation wrappers

export async function dbSaveSettings(settings: HomepageSettings) {
  try {
    const docRef = doc(db, "settings", "global");
    await setDoc(docRef, settings);
  } catch (err) {
    console.error("Error writing settings:", err);
    handleFirestoreError(err, OperationType.WRITE, "settings/global");
  }
}

export async function dbSaveProduct(product: Product) {
  try {
    const docRef = doc(db, "products", product.id);
    await setDoc(docRef, product);
  } catch (err) {
    console.error("Error writing product:", err);
    handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function dbDeleteProduct(id: string) {
  try {
    const docRef = doc(db, "products", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error("Error deleting product:", err);
    handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
  }
}

export async function dbSaveArticle(article: Article) {
  try {
    const docRef = doc(db, "articles", article.id);
    await setDoc(docRef, article);
  } catch (err) {
    console.error("Error writing article:", err);
    handleFirestoreError(err, OperationType.WRITE, `articles/${article.id}`);
  }
}

export async function dbDeleteArticle(id: string) {
  try {
    const docRef = doc(db, "articles", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error("Error deleting article:", err);
    handleFirestoreError(err, OperationType.DELETE, `articles/${id}`);
  }
}

export async function dbSaveOrder(order: Order) {
  try {
    const docRef = doc(db, "orders", order.id);
    await setDoc(docRef, order);
  } catch (err) {
    console.error("Error writing order:", err);
    handleFirestoreError(err, OperationType.WRITE, `orders/${order.id}`);
  }
}

export async function dbDeleteOrder(id: string) {
  try {
    const docRef = doc(db, "orders", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error("Error deleting order:", err);
    handleFirestoreError(err, OperationType.DELETE, `orders/${id}`);
  }
}

export async function dbSaveCollaboration(collab: CollaborationSubmission) {
  try {
    const docRef = doc(db, "collaborations", collab.id);
    await setDoc(docRef, collab);
  } catch (err) {
    console.error("Error writing collaboration:", err);
    handleFirestoreError(err, OperationType.WRITE, `collaborations/${collab.id}`);
  }
}

export async function dbDeleteCollaboration(id: string) {
  try {
    const docRef = doc(db, "collaborations", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error("Error deleting collaboration:", err);
    handleFirestoreError(err, OperationType.DELETE, `collaborations/${id}`);
  }
}

export async function dbSaveContact(contact: ContactSubmission) {
  try {
    const docRef = doc(db, "contacts", contact.id);
    await setDoc(docRef, contact);
  } catch (err) {
    console.error("Error writing contact:", err);
    handleFirestoreError(err, OperationType.WRITE, `contacts/${contact.id}`);
  }
}

export async function dbDeleteContact(id: string) {
  try {
    const docRef = doc(db, "contacts", id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error("Error deleting contact:", err);
    handleFirestoreError(err, OperationType.DELETE, `contacts/${id}`);
  }
}

export async function dbSaveMetric(metric: Metric) {
  try {
    const docRef = doc(db, "metrics", metric.id);
    await setDoc(docRef, metric);
  } catch (err) {
    console.error("Error writing metric:", err);
    handleFirestoreError(err, OperationType.WRITE, `metrics/${metric.id}`);
  }
}

export async function dbSaveHighlight(highlight: ValueHighlight) {
  try {
    const docRef = doc(db, "highlights", highlight.id);
    await setDoc(docRef, highlight);
  } catch (err) {
    console.error("Error writing highlight:", err);
    handleFirestoreError(err, OperationType.WRITE, `highlights/${highlight.id}`);
  }
}

export async function dbSaveBuilder(builder: Builder) {
  try {
    const docRef = doc(db, "builders", builder.id);
    await setDoc(docRef, builder);
  } catch (err) {
    console.error("Error writing builder:", err);
    handleFirestoreError(err, OperationType.WRITE, `builders/${builder.id}`);
  }
}

export async function dbSaveTestimonial(testimonial: Testimonial) {
  try {
    const docRef = doc(db, "testimonials", testimonial.id);
    await setDoc(docRef, testimonial);
  } catch (err) {
    console.error("Error writing testimonial:", err);
    handleFirestoreError(err, OperationType.WRITE, `testimonials/${testimonial.id}`);
  }
}

// Reset helper to wipe all databases and reload from original source
export async function dbResetToDefaults(
  defaultProducts: Product[],
  defaultArticles: Article[],
  defaultSettings: HomepageSettings,
  defaultCollabs: CollaborationSubmission[],
  defaultContacts: ContactSubmission[],
  defaultMetrics?: Metric[],
  defaultHighlights?: ValueHighlight[],
  defaultBuilders?: Builder[],
  defaultTestimonials?: Testimonial[]
) {
  try {
    // Delete all current docs in products
    const productsSnap = await getDocs(collection(db, "products"));
    for (const d of productsSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete all current docs in articles
    const articlesSnap = await getDocs(collection(db, "articles"));
    for (const d of articlesSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete all current docs in orders
    const ordersSnap = await getDocs(collection(db, "orders"));
    for (const d of ordersSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete all current docs in collaborations
    const collabsSnap = await getDocs(collection(db, "collaborations"));
    for (const d of collabsSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete all current docs in contacts
    const contactsSnap = await getDocs(collection(db, "contacts"));
    for (const d of contactsSnap.docs) {
      await deleteDoc(d.ref);
    }

    // Delete metrics
    const metricsSnap = await getDocs(collection(db, "metrics"));
    for (const d of metricsSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete highlights
    const highlightsSnap = await getDocs(collection(db, "highlights"));
    for (const d of highlightsSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete builders
    const buildersSnap = await getDocs(collection(db, "builders"));
    for (const d of buildersSnap.docs) {
      await deleteDoc(d.ref);
    }
    // Delete testimonials
    const testimonialsSnap = await getDocs(collection(db, "testimonials"));
    for (const d of testimonialsSnap.docs) {
      await deleteDoc(d.ref);
    }

    // Set settings
    await setDoc(doc(db, "settings", "global"), defaultSettings);

    // Batch write defaults
    const pBatch = writeBatch(db);
    defaultProducts.forEach((p) => pBatch.set(doc(db, "products", p.id), p));
    await pBatch.commit();

    const aBatch = writeBatch(db);
    defaultArticles.forEach((a) => aBatch.set(doc(db, "articles", a.id), a));
    await aBatch.commit();

    const colBatch = writeBatch(db);
    defaultCollabs.forEach((c) => colBatch.set(doc(db, "collaborations", c.id), c));
    await colBatch.commit();

    const conBatch = writeBatch(db);
    defaultContacts.forEach((c) => conBatch.set(doc(db, "contacts", c.id), c));
    await conBatch.commit();

    if (defaultMetrics) {
      const mBatch = writeBatch(db);
      defaultMetrics.forEach((m) => mBatch.set(doc(db, "metrics", m.id), m));
      await mBatch.commit();
    }

    if (defaultHighlights) {
      const hBatch = writeBatch(db);
      defaultHighlights.forEach((h) => hBatch.set(doc(db, "highlights", h.id), h));
      await hBatch.commit();
    }

    if (defaultBuilders) {
      const bBatch = writeBatch(db);
      defaultBuilders.forEach((b) => bBatch.set(doc(db, "builders", b.id), b));
      await bBatch.commit();
    }

    if (defaultTestimonials) {
      const tBatch = writeBatch(db);
      defaultTestimonials.forEach((t) => tBatch.set(doc(db, "testimonials", t.id), t));
      await tBatch.commit();
    }

  } catch (e) {
    console.error("Failed to reset database", e);
    handleFirestoreError(e, OperationType.DELETE, "all_collections");
    throw e;
  }
}

export async function tryMigrateFromOldDatabase() {
  const oldConfig = {
    apiKey: "AIzaSyC_GgfkG8X4X6gznyAYKN3miGysF7jSFhA",
    authDomain: "sylvan-haiku-x40ks.firebaseapp.com",
    projectId: "sylvan-haiku-x40ks",
    storageBucket: "sylvan-haiku-x40ks.firebasestorage.app",
    messagingSenderId: "710370491105",
    appId: "1:710370491105:web:82f5f2468a382209f015a0"
  };
  const oldDbId = "ai-studio-remixseagrowwada-229ae3bb-6ef7-4b11-9303-81b50a2b6f53";

  try {
    const apps = getApps();
    let oldApp = apps.find(a => a.name === "oldApp");
    if (!oldApp) {
      oldApp = initializeApp(oldConfig, "oldApp");
    }
    const oldDb = initializeFirestore(oldApp, {
      experimentalForceLongPolling: true
    }, oldDbId);

    console.log("Starting migration from old database...");
    let migratedCount = 0;

    // 1. Migrate articles
    const oldArticlesSnap = await getDocs(collection(oldDb, "articles"));
    if (!oldArticlesSnap.empty) {
      console.log(`Found ${oldArticlesSnap.size} articles in old database. Migrating...`);
      const batch = writeBatch(db);
      oldArticlesSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const dRef = doc(db, "articles", docSnap.id);
        batch.set(dRef, data);
      });
      await batch.commit();
      migratedCount += oldArticlesSnap.size;
      console.log("Articles migration successful!");
    }

    // 2. Migrate products
    const oldProductsSnap = await getDocs(collection(oldDb, "products"));
    if (!oldProductsSnap.empty) {
      console.log(`Found ${oldProductsSnap.size} products in old database. Migrating...`);
      const batch = writeBatch(db);
      oldProductsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const dRef = doc(db, "products", docSnap.id);
        batch.set(dRef, data);
      });
      await batch.commit();
      migratedCount += oldProductsSnap.size;
      console.log("Products migration successful!");
    }

    // 3. Migrate settings
    const oldSettingsSnap = await getDocs(collection(oldDb, "settings"));
    if (!oldSettingsSnap.empty) {
      console.log("Found settings in old database. Migrating...");
      const batch = writeBatch(db);
      oldSettingsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const dRef = doc(db, "settings", docSnap.id);
        batch.set(dRef, data);
      });
      await batch.commit();
      console.log("Settings migration successful!");
    }

    // 4. Migrate collaborations
    const oldCollabsSnap = await getDocs(collection(oldDb, "collaborations"));
    if (!oldCollabsSnap.empty) {
      const batch = writeBatch(db);
      oldCollabsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const dRef = doc(db, "collaborations", docSnap.id);
        batch.set(dRef, data);
      });
      await batch.commit();
    }

    // 5. Migrate contacts
    const oldContactsSnap = await getDocs(collection(oldDb, "contacts"));
    if (!oldContactsSnap.empty) {
      const batch = writeBatch(db);
      oldContactsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const dRef = doc(db, "contacts", docSnap.id);
        batch.set(dRef, data);
      });
      await batch.commit();
    }

    // 6. Migrate builders
    try {
      const oldBuildersSnap = await getDocs(collection(oldDb, "builders"));
      if (!oldBuildersSnap.empty) {
        console.log(`Found ${oldBuildersSnap.size} builders in old database. Migrating...`);
        const batch = writeBatch(db);
        oldBuildersSnap.forEach((docSnap) => {
          const data = docSnap.data();
          const dRef = doc(db, "builders", docSnap.id);
          batch.set(dRef, data);
        });
        await batch.commit();
        console.log("Builders migration successful!");
      }
    } catch (e) {
      console.log("No builders found in old database or migration failed for builders, skipping.");
    }

    // 7. Migrate metrics
    try {
      const oldMetricsSnap = await getDocs(collection(oldDb, "metrics"));
      if (!oldMetricsSnap.empty) {
        console.log(`Found ${oldMetricsSnap.size} metrics in old database. Migrating...`);
        const batch = writeBatch(db);
        oldMetricsSnap.forEach((docSnap) => {
          const data = docSnap.data();
          const dRef = doc(db, "metrics", docSnap.id);
          batch.set(dRef, data);
        });
        await batch.commit();
        console.log("Metrics migration successful!");
      }
    } catch (e) {
      console.log("No metrics found in old database, skipping.");
    }

    // 8. Migrate highlights
    try {
      const oldHighlightsSnap = await getDocs(collection(oldDb, "highlights"));
      if (!oldHighlightsSnap.empty) {
        console.log(`Found ${oldHighlightsSnap.size} highlights in old database. Migrating...`);
        const batch = writeBatch(db);
        oldHighlightsSnap.forEach((docSnap) => {
          const data = docSnap.data();
          const dRef = doc(db, "highlights", docSnap.id);
          batch.set(dRef, data);
        });
        await batch.commit();
        console.log("Highlights migration successful!");
      }
    } catch (e) {
      console.log("No highlights found in old database, skipping.");
    }

    // 9. Migrate testimonials
    try {
      const oldTestimonialsSnap = await getDocs(collection(oldDb, "testimonials"));
      if (!oldTestimonialsSnap.empty) {
        console.log(`Found ${oldTestimonialsSnap.size} testimonials in old database. Migrating...`);
        const batch = writeBatch(db);
        oldTestimonialsSnap.forEach((docSnap) => {
          const data = docSnap.data();
          const dRef = doc(db, "testimonials", docSnap.id);
          batch.set(dRef, data);
        });
        await batch.commit();
        console.log("Testimonials migration successful!");
      }
    } catch (e) {
      console.log("No testimonials found in old database, skipping.");
    }

    console.log("Migration completed successfully!");
    return { success: true, count: migratedCount };
  } catch (error) {
    console.error("Migration from old database failed:", error);
    return { success: false, error: String(error) };
  }
}
