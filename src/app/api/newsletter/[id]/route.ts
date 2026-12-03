import { NextRequest, NextResponse } from 'next/server';
import { newsletterFirestore, NEWSLETTER_STATUSES } from '@/lib/firebase-admin';
import type { NewsletterStatus } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const status = body.status as NewsletterStatus;

    if (!NEWSLETTER_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Estado no válido' },
        { status: 400 }
      );
    }

    const subscriber = await newsletterFirestore.updateStatus(params.id, status);
    return NextResponse.json({ success: true, subscriber });
  } catch (error) {
    console.error('Error updating newsletter subscriber:', error);
    return NextResponse.json(
      { success: false, error: 'No se pudo actualizar el suscriptor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await newsletterFirestore.delete(params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting newsletter subscriber:', error);
    return NextResponse.json(
      { success: false, error: 'No se pudo eliminar el suscriptor' },
      { status: 500 }
    );
  }
}
