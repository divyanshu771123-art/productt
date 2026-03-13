import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mart_id = searchParams.get('mart_id');
    const category_id = searchParams.get('category_id');
    const search = searchParams.get('search');
    const seller_id = searchParams.get('seller_id');

    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        marts (
          name,
          logo_url
        ),
        categories (
          name
        ),
        profiles:seller_id (
          full_name
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (mart_id) {
      query = query.eq('mart_id', mart_id);
    }

    if (category_id) {
      query = query.eq('category_id', category_id);
    }

    if (seller_id) {
      query = query.eq('seller_id', seller_id);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data: products, error } = await query;

    if (error) {
      console.error('Fetch products error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      );
    }

    return NextResponse.json({ products });
  } catch (error: any) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const POST = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;

    if (user.role !== 'seller' && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only sellers can create products' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { mart_id, category_id, name, description, price, stock_quantity, images } = body;

    const validation = validateRequest(
      {
        mart_id: { required: true, type: 'string' },
        name: { required: true, type: 'string', minLength: 2 },
        description: { required: true, type: 'string', minLength: 10 },
        price: { required: true, type: 'number', min: 0 },
        stock_quantity: { required: true, type: 'number', min: 0 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    if (user.role === 'seller') {
      const { data: assignment } = await supabaseAdmin
        .from('mart_sellers')
        .select('id')
        .eq('mart_id', mart_id)
        .eq('seller_id', user.id)
        .maybeSingle();

      if (!assignment) {
        return NextResponse.json(
          { error: 'You are not assigned to this mart' },
          { status: 403 }
        );
      }
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .insert({
        mart_id,
        seller_id: user.id,
        category_id,
        name,
        description,
        price,
        stock_quantity,
        images: images || [],
      })
      .select()
      .single();

    if (error) {
      console.error('Create product error:', error);
      return NextResponse.json(
        { error: 'Failed to create product' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Product created successfully',
        product,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
