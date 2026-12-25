import { NextRequest, NextResponse } from 'next/server';
import { blogFirestore } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-auth';
import { normalizeArticleHtml } from '@/lib/blog-utils';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const post = await blogFirestore.getById(params.id);
    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Artículo no encontrado' },
        { status: 404 }
      );
    }
    return NextResponse.json({ post, success: true });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener artículo: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin(request);
  if (admin instanceof NextResponse) return admin;

  try {
    const body = await request.json();
    delete body.id;
    delete body.createdAt;
    if (typeof body.content === 'string') {
      body.content = normalizeArticleHtml(body.content);
    }
    const updatedPost = await blogFirestore.update(params.id, body);
    return NextResponse.json({ post: updatedPost, success: true });
  } catch (error) {
    console.error('Error updating blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Error al actualizar artículo: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin(request);
  if (admin instanceof NextResponse) return admin;

  try {
    await blogFirestore.delete(params.id);
    return NextResponse.json({
      success: true,
      message: 'Artículo eliminado de Firestore',
    });
  } catch (error) {
    console.error('Error deleting blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Error al eliminar artículo: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
