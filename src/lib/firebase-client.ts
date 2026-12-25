// Cliente Firebase para el frontend
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAtdzDzkjkZBhPLgnzemJbYxNwsdVpd8TQ',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'tiendaldg.firebaseio.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'tiendaldg',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'tiendaldg.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '379198593942',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:379198593942:web:9f17f3f60a916394b8dbb7',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/**
 * Cabecera Authorization con el token de la sesión del administrador.
 * Las rutas de escritura del servidor la exigen (ver src/lib/admin-auth.ts).
 * Si no hay sesión, devuelve un objeto vacío y el servidor responderá 401.
 */
export async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  try {
    const token = await user.getIdToken();
    return { Authorization: `Bearer ${token}` };
  } catch (error) {
    console.error('Error obteniendo el token de sesión:', error);
    return {};
  }
}

// Servicio de subida de imágenes
export class ImageUploadService {
  private bucket = storage;

  async uploadImage(file: File, path: string): Promise<string> {
    try {
      // Comprimir imagen antes de enviar
      const compressedFile = await this.compressImage(file);

      // Subir a través de nuestra API (Admin SDK) para evitar CORS y reglas de Storage
      const formData = new FormData();
      formData.append('file', compressedFile, file.name);
      formData.append('path', path);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: await getAdminAuthHeaders(),
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Error del servidor al subir imagen');
      }

      // Retornar URL relativa del proxy para evitar CORS al mostrar
      return data.proxyUrl || data.url;
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      throw new Error('Error al subir la imagen: ' + (error as Error).message);
    }
  }

  async uploadMultipleImages(files: File[], folder: string): Promise<string[]> {
    const uploadPromises = files.map((file, index) => {
      const path = `${folder}/${Date.now()}_${index}_${file.name}`;
      return this.uploadImage(file, path);
    });
    
    return Promise.all(uploadPromises);
  }

  /**
   * Convierte una URL de Firebase Storage a URL relativa del proxy
   * Esto evita problemas de CORS cuando se carga la imagen
   */
  static convertToProxyUrl(firebaseUrl: string): string {
    if (!firebaseUrl || firebaseUrl === '') return firebaseUrl;

    // Si ya es una URL del proxy o relativa/local, dejarla tal cual
    if (firebaseUrl.startsWith('/api/image-proxy/') || firebaseUrl.startsWith('/')) {
      return firebaseUrl;
    }

    // URL de Firebase Storage: extraer ruta después de /o/
    if (firebaseUrl.includes('firebasestorage.googleapis.com') || firebaseUrl.includes('storage.googleapis.com')) {
      const match = firebaseUrl.match(/\/o\/([^?]+)/);
      if (match && match[1]) {
        return `/api/image-proxy/${decodeURIComponent(match[1])}`;
      }
    }

    return firebaseUrl;
  }

  async deleteImage(url: string): Promise<void> {
    try {
      const storageRef = ref(this.bucket, url);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error eliminando imagen:', error);
    }
  }

  // Compresión básica de imagen (reducir tamaño)
  private async compressImage(file: File, maxSize: number = 800): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Redimensionar si es muy grande
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);
            width = width * ratio;
            height = height * ratio;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now()
                });
                resolve(compressedFile);
              } else {
                resolve(file);
              }
            },
            'image/jpeg',
            0.8 // Calidad 80%
          );
        };
        img.onerror = () => resolve(file);
        img.src = e.target!.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }
}

export default app;
