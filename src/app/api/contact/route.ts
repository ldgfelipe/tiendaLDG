import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

// Formulario de contacto: guarda el mensaje en Firestore
// (colección `contactMessages`) para que el administrador lo revise.
// Antes no existía esta ruta y el formulario limpiaba los datos sin
// enviar nada ni mostrar confirmación.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son obligatorios' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'El correo electrónico no es válido' },
        { status: 400 }
      );
    }

    if (message.length > 5000) {
      return NextResponse.json(
        { success: false, error: 'El mensaje es demasiado largo (máximo 5000 caracteres)' },
        { status: 400 }
      );
    }

    const docRef = await adminDb.collection('contactMessages').add({
      name,
      email,
      subject,
      message,
      read: false,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error('Error guardando mensaje de contacto:', error);
    return NextResponse.json(
      { success: false, error: 'No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.' },
      { status: 500 }
    );
  }
}
