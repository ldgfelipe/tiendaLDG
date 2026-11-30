import { NextRequest, NextResponse } from 'next/server';
import { blogFirestore } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const post = await blogFirestore.getBySlug(params.slug);
    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Artículo no encontrado' },
        { status: 404 }
      );
    }
    return NextResponse.json({ post, success: true });
  } catch (error) {
    console.error('Error fetching blog post by slug:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener artículo: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
