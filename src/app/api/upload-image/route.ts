import { NextRequest, NextResponse } from 'next/server';
import { adminStorage } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// Sube imágenes al servidor usando el Admin SDK (sin problemas de CORS ni reglas)
// Solo el administrador puede subir: la subida escribe en el bucket con el
// Admin SDK y antes era pública para cualquiera.
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (admin instanceof NextResponse) return admin;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const path = (formData.get('path') as string) || `products/${Date.now()}_image`;

    if (!file) {
      return NextResponse.json({ error: 'No se envió archivo' }, { status: 400 });
    }

    const bucket = adminStorage.bucket();
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${path}_${Date.now()}.${(file.name.split('.').pop() || 'jpg').toLowerCase()}`;
    const fileRef = bucket.file(fileName);

    await fileRef.save(buffer, {
      contentType: file.type || 'image/jpeg',
      metadata: { contentType: file.type || 'image/jpeg' },
    });

    // Hacer público el archivo para lectura
    await fileRef.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      proxyUrl: `/api/image-proxy/${fileName}`,
      fileName,
    });
  } catch (error: any) {
    console.error('Error subiendo imagen:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Error al subir imagen',
    }, { status: 500 });
  }
}
