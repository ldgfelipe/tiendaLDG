import { NextRequest, NextResponse } from 'next/server';
import { productFirestore } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-auth';
import { detectAffiliateProvider } from '@/services/affiliate-service';
import { Product } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const products = await productFirestore.getAll();
    return NextResponse.json({
      products,
      success: true,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({
      products: [],
      success: false,
      error: 'Error al cargar productos',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (admin instanceof NextResponse) return admin;

  try {
    const body = await request.json();
    // El proveedor se normaliza en el servidor: un enlace meli.la es
    // Mercado Libre aunque el cliente lo haya clasificado como 'other'.
    const affiliateLink: string = body.affiliateLink || '';
    const affiliateProvider =
      body.affiliateProvider &&
      String(body.affiliateProvider).toLowerCase() !== 'other'
        ? String(body.affiliateProvider).toLowerCase()
        : detectAffiliateProvider(affiliateLink);
    const newProduct: Product = {
      id: body.id || Date.now().toString(),
      title: body.title || '',
      description: body.description || '',
      price: body.price || 0,
      originalPrice: body.originalPrice || null,
      affiliateLink,
      image: body.image || '/placeholder-product.jpg',
      images: body.images || ['/placeholder-product.jpg'],
      category: body.category || [],
      rating: body.rating || 0,
      reviewCount: body.reviewCount || 0,
      clickCount: body.clickCount || 0,
      affiliateProvider,
      brand: body.brand || undefined,
      stock: typeof body.stock === 'number' ? body.stock : undefined,
      commission: body.commission || 0,
      lastUpdated: new Date(),
      seoKeywords: body.seoKeywords || [],
      aiSummary: body.aiSummary || body.description || '',
      targetAudience: body.targetAudience || [],
      features: body.features || [],
      pros: body.pros || [],
      cons: body.cons || [],
      faq: body.faq || [],
    };

    const savedProduct = await productFirestore.create(newProduct);

    return NextResponse.json({
      product: savedProduct,
      success: true,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({
      success: false,
      error: 'Error al crear producto: ' + (error as Error).message,
    }, { status: 500 });
  }
}