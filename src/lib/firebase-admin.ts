// Admin SDK de Firebase para las API routes del servidor.
// El Admin SDK omite las reglas de seguridad de Firestore: las rutas que
// escriben datos DEBEN comprobar antes la sesión con `requireAdmin`
// (src/lib/admin-auth.ts). Nunca llames a productFirestore/blogFirestore
// para escribir sin esa comprobación.
import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { slugify } from '@/lib/blog-utils';

// Inicializar solo una vez (Next.js puede recargar módulos en dev)
if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
    projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'tiendaldg',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'tiendaldg.firebasestorage.app',
  });
}

const db = getFirestore();
const storage = getStorage();
export const adminAuth = getAuth();
export const adminDb = db;
const productsCollection = db.collection('products');
const blogPostsCollection = db.collection('blogPosts');
const newsletterCollection = db.collection('newsletterSubscribers');

export { storage as adminStorage };

// Convertir timestamps de Firestore a ISO para el frontend
function serializeValues(data: any) {
  const serialized: any = { ...data };

  for (const key of Object.keys(serialized)) {
    const value = serialized[key];
    if (value && typeof value.toDate === 'function') {
      serialized[key] = value.toDate().toISOString();
    } else if (value instanceof Date) {
      serialized[key] = value.toISOString();
    }
  }

  return serialized;
}

function serialize(doc: any) {
  return { id: doc.id, ...serializeValues(doc.data() || {}) };
}


// Firestore rechaza valores undefined: se omiten antes de guardar
// (p. ej. stock o brand cuando el alta de producto no los manda).
function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) clean[key] = value;
  }
  return clean as T;
}

export const productFirestore = {
  async create(productData: any) {
    const id = productData.id || Date.now().toString();
    const docRef = productsCollection.doc(id);
    const product = {
      ...productData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      clickCount: productData.clickCount || 0,
    };
    delete (product as any).lastUpdated; // Evitar conflictos con Date serializado
    await docRef.set(stripUndefined(product));
    return product;
  },

  async getAll() {
    const snapshot = await productsCollection.orderBy('createdAt', 'desc').get();
    return snapshot.docs.map(serialize);
  },

  async getById(id: string) {
    const doc = await productsCollection.doc(id).get();
    if (!doc.exists) return null;
    return serialize(doc);
  },

  async update(id: string, data: any) {
    const docRef = productsCollection.doc(id);
    const updateData = { ...data, updatedAt: new Date() };
    delete (updateData as any).id;
    await docRef.update(updateData);
    return { id, ...updateData };
  },

  async delete(id: string) {
    await productsCollection.doc(id).delete();
    return { success: true };
  },

  async incrementClick(id: string) {
    await productsCollection.doc(id).update({
      clickCount: FieldValue.increment(1),
      lastUpdated: new Date(),
    });
    return { success: true };
  },
};

// Helper para artículos del blog
export const blogFirestore = {
  async create(postData: any) {
    const id = postData.id || Date.now().toString();
    const docRef = blogPostsCollection.doc(id);
    const now = new Date();
    const post: any = {
      ...postData,
      id,
      slug: postData.slug || slugify(postData.title || 'articulo'),
      publishedAt: postData.publishedAt ? new Date(postData.publishedAt) : now,
      createdAt: now,
      updatedAt: now,
    };
    delete post.lastUpdated;
    await docRef.set(stripUndefined(post));
    return serializeValues(post);
  },

  async getAll(filters?: { category?: string; status?: string }) {
    // Usamos un solo where para no requerir índices compuestos; el otro filtro se aplica en memoria.
    let query: any = blogPostsCollection;
    if (filters?.status) query = query.where('status', '==', filters.status);
    else if (filters?.category) query = query.where('category', '==', filters.category);

    const snapshot = await query.get();
    let docs = snapshot.docs.map(serialize) as any[];

    if (filters?.category && filters?.status) {
      docs = docs.filter((post) => post.category === filters.category);
    }

    return docs.sort((a, b) => {
      const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return dateB - dateA;
    });
  },

  async getById(id: string) {
    const doc = await blogPostsCollection.doc(id).get();
    if (!doc.exists) return null;
    return serialize(doc);
  },

  async getBySlug(slug: string) {
    const snapshot = await blogPostsCollection.where('slug', '==', slug).limit(1).get();
    if (snapshot.empty) return null;
    return serialize(snapshot.docs[0]);
  },

  async update(id: string, data: any) {
    const docRef = blogPostsCollection.doc(id);
    const updateData: any = { ...data, updatedAt: new Date() };
    delete updateData.id;
    delete updateData.createdAt;
    if (data.publishedAt) {
      updateData.publishedAt = new Date(data.publishedAt);
    } else {
      delete updateData.publishedAt;
    }
    await docRef.update(updateData);
    const updated = await this.getById(id);
    return serializeValues({ id, ...updated, ...updateData });
  },

  async delete(id: string) {
    await blogPostsCollection.doc(id).delete();
    return { success: true };
  },
};

export const NEWSLETTER_STATUSES = ['active', 'unsubscribed', 'bounced'] as const;
export type NewsletterStatus = (typeof NEWSLETTER_STATUSES)[number];

// Suscriptores del newsletter (formulario del blog, etc.)
export const newsletterFirestore = {
  async subscribe(rawEmail: string, source = 'blog') {
    const email = rawEmail.trim().toLowerCase();
    const snapshot = await newsletterCollection.where('email', '==', email).limit(1).get();

    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      const existing = doc.data() || {};
      await doc.ref.update({
        status: 'active',
        subscriptionDate: new Date(),
        source,
      });
      return {
        created: false,
        subscriber: serializeValues({
          id: doc.id,
          ...existing,
          status: 'active',
          subscriptionDate: new Date(),
          source,
        }),
      };
    }

    const id = Date.now().toString();
    const subscriber = {
      id,
      email,
      subscriptionDate: new Date(),
      source,
      preferences: [] as string[],
      status: 'active' as NewsletterStatus,
    };

    await newsletterCollection.doc(id).set(subscriber);
    return { created: true, subscriber: serializeValues(subscriber) };
  },

  async getAll(filters?: { status?: string }) {
    let query: any = newsletterCollection;
    if (filters?.status) query = query.where('status', '==', filters.status);

    const snapshot = await query.get();
    const docs = snapshot.docs.map(serialize) as any[];

    return docs.sort((a, b) => {
      const dateA = a.subscriptionDate ? new Date(a.subscriptionDate).getTime() : 0;
      const dateB = b.subscriptionDate ? new Date(b.subscriptionDate).getTime() : 0;
      return dateB - dateA;
    });
  },

  async updateStatus(id: string, status: NewsletterStatus) {
    await newsletterCollection.doc(id).update({ status });
    const doc = await newsletterCollection.doc(id).get();
    return serialize(doc);
  },

  async delete(id: string) {
    await newsletterCollection.doc(id).delete();
    return { success: true };
  },
};
