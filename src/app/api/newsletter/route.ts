import { NextRequest, NextResponse } from 'next/server';
import { newsletterFirestore } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const subscribers = await newsletterFirestore.getAll({ status });

    return NextResponse.json({ subscribers, success: true });
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error);
    return NextResponse.json(
      { subscribers: [], success: false, error: 'Error al cargar suscriptores' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim() : '';

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Ingresa un correo electrónico válido' },
        { status: 400 }
      );
    }

    const source =
      typeof body.source === 'string' && body.source.trim() ? body.source.trim() : 'blog';

    const result = await newsletterFirestore.subscribe(email, source);

    return NextResponse.json({
      success: true,
      created: result.created,
      message: result.created
        ? '¡Gracias por suscribirte!'
        : 'Ya estabas suscrito. Hemos reactivado tu suscripción.',
      subscriber: result.subscriber,
    });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    return NextResponse.json(
      { success: false, error: 'No se pudo completar la suscripción. Inténtalo de nuevo.' },
      { status: 500 }
    );
  }
}
