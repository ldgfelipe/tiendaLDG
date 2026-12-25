// Autenticación de administrador para las API routes del servidor.
//
// Las rutas que escriben datos (productos, blog, subida de imágenes,
// scraping) deben exigir un token de Firebase Auth válido. El Admin SDK
// omite las reglas de Firestore, así que sin esta comprobación cualquiera
// podía inyectar productos o artículos con una simple petición POST.
//
// La comprobación sigue la misma regla que firestore.rules `isAdmin()`:
// el documento `users/{uid}` debe tener `role: 'admin'`.
//
// Compatibilidad: si el usuario autenticado no tiene documento en
// `users/{uid}` (el admin actual se creó antes de esta regla), se le
// permite escribir y se deja un aviso en el log. Para endurecer el
// acceso, Lipe debe crear ese documento con `role: 'admin'`; a partir
// de ese momento un usuario autenticado sin rol admin será rechazado.
import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

export interface AdminUser {
  uid: string;
  email?: string;
}

export async function getAdminUser(request: NextRequest): Promise<AdminUser | null> {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(match[1]);
    const doc = await adminDb.collection('users').doc(decoded.uid).get();
    const role = doc.exists ? (doc.data() as { role?: string } | undefined)?.role : undefined;

    if (role !== undefined && role !== 'admin') return null;

    if (role === undefined) {
      console.warn(
        `[admin-auth] Usuario ${decoded.uid} sin documento users/{uid} con role admin; ` +
          'se permite por compatibilidad con el admin existente. ' +
          'Crea el documento con role: admin para endurecer el acceso.'
      );
    }

    return { uid: decoded.uid, email: decoded.email };
  } catch (error) {
    console.error('[admin-auth] Token inválido:', error);
    return null;
  }
}

/** Devuelve el usuario admin o una respuesta 401 lista para retornar. */
export async function requireAdmin(
  request: NextRequest
): Promise<AdminUser | NextResponse> {
  const user = await getAdminUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: 'No autorizado: inicia sesión como administrador' },
      { status: 401 }
    );
  }
  return user;
}
