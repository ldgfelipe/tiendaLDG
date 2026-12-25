import { NextRequest, NextResponse } from 'next/server';
import { blogFirestore } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-auth';
import { slugify, stripHtml, calculateReadTime, normalizeArticleHtml } from '@/lib/blog-utils';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const post = await blogFirestore.getBySlug(slug);
      return NextResponse.json({ post, success: true });
    }

    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const posts = await blogFirestore.getAll({ category, status });

    return NextResponse.json({ posts, success: true });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json(
      { posts: [], success: false, error: 'Error al cargar artículos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (admin instanceof NextResponse) return admin;

  try {
    const body = await request.json();

    if (!body.title || !body.title.trim()) {
      return NextResponse.json(
        { success: false, error: 'El título es obligatorio' },
        { status: 400 }
      );
    }

    const content = normalizeArticleHtml(body.content || '');
    const excerpt = body.excerpt || stripHtml(content).slice(0, 180);

    const postData = {
      title: body.title.trim(),
      slug: body.slug || slugify(body.title),
      excerpt,
      content,
      author: body.author || 'TiendaLDG',
      publishedAt: body.publishedAt || new Date().toISOString(),
      tags: Array.isArray(body.tags) ? body.tags : [],
      category: body.category || 'Guías',
      seoTitle: body.seoTitle || body.title.trim(),
      seoDescription: body.seoDescription || excerpt,
      canonicalUrl: body.canonicalUrl || '',
      relatedProducts: Array.isArray(body.relatedProducts) ? body.relatedProducts : [],
      readTime: Number(body.readTime) || calculateReadTime(content),
      featuredImage: body.featuredImage || '/images/blog/blog-default.svg',
      status: ['draft', 'published', 'archived'].includes(body.status) ? body.status : 'draft',
      aiGenerated: Boolean(body.aiGenerated),
    };

    const savedPost = await blogFirestore.create(postData);
    return NextResponse.json({ post: savedPost, success: true });
  } catch (error) {
    console.error('Error creating blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Error al crear artículo: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
