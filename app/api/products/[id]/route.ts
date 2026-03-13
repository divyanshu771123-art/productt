import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        marts (
          name,
          description,
          logo_url
        ),
        categories (
          name
        ),
        profiles:seller_id (
          full_name
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (error || !product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (error: any) {
    console.error('Get product error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const PATCH = requireAuth(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const user = (request as any).user;
      const { id } = params;

      const { data: product, error: fetchError } = await supabaseAdmin
        .from('products')
        .select('seller_id')
        .eq('id', id)
        .maybeSingle();

      if (fetchError || !product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }

      if (user.role !== 'admin' && product.seller_id !== user.id) {
        return NextResponse.json(
          { error: 'You do not have permission to update this product' },
          { status: 403 }
        );
      }

      const body = await request.json();
      const { name, description, price, stock_quantity, images, is_active } = body;

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (price !== undefined) updateData.price = price;
      if (stock_quantity !== undefined) updateData.stock_quantity = stock_quantity;
      if (images !== undefined) updateData.images = images;
      if (is_active !== undefined) updateData.is_active = is_active;

      const { data: updatedProduct, error } = await supabaseAdmin
        .from('products')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update product error:', error);
        return NextResponse.json(
          { error: 'Failed to update product' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Product updated successfully',
        product: updatedProduct,
      });
    } catch (error: any) {
      console.error('Update product error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);

export const DELETE = requireAuth(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const user = (request as any).user;
      const { id } = params;

      const { data: product, error: fetchError } = await supabaseAdmin
        .from('products')
        .select('seller_id')
        .eq('id', id)
        .maybeSingle();

      if (fetchError || !product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }

      if (user.role !== 'admin' && product.seller_id !== user.id) {
        return NextResponse.json(
          { error: 'You do not have permission to delete this product' },
          { status: 403 }
        );
      }

      const { error } = await supabaseAdmin
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete product error:', error);
        return NextResponse.json(
          { error: 'Failed to delete product' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Product deleted successfully',
      });
    } catch (error: any) {
      console.error('Delete product error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);
