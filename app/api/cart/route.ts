import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;

    const { data: cartItems, error } = await supabaseAdmin
      .from('cart_items')
      .select(`
        *,
        products (
          id,
          name,
          description,
          price,
          stock_quantity,
          images,
          marts (
            name
          )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fetch cart error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({ cartItems });
  } catch (error: any) {
    console.error('Get cart error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const POST = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { product_id, quantity } = body;

    const validation = validateRequest(
      {
        product_id: { required: true, type: 'string' },
        quantity: { required: true, type: 'number', min: 1 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: product, error: productError } = await supabaseAdmin
      .from('products')
      .select('id, stock_quantity, is_active')
      .eq('id', product_id)
      .maybeSingle();

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    if (!product.is_active) {
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      );
    }

    if (product.stock_quantity < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      );
    }

    const { data: existingItem } = await supabaseAdmin
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', product_id)
      .maybeSingle();

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (product.stock_quantity < newQuantity) {
        return NextResponse.json(
          { error: 'Insufficient stock' },
          { status: 400 }
        );
      }

      const { data: cartItem, error } = await supabaseAdmin
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', existingItem.id)
        .select()
        .single();

      if (error) {
        console.error('Update cart error:', error);
        return NextResponse.json(
          { error: 'Failed to update cart' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Cart updated successfully',
        cartItem,
      });
    }

    const { data: cartItem, error } = await supabaseAdmin
      .from('cart_items')
      .insert({
        user_id: user.id,
        product_id,
        quantity,
      })
      .select()
      .single();

    if (error) {
      console.error('Add to cart error:', error);
      return NextResponse.json(
        { error: 'Failed to add to cart' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Added to cart successfully',
        cartItem,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Add to cart error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const PATCH = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { item_id, quantity } = body;

    const validation = validateRequest(
      {
        item_id: { required: true, type: 'string' },
        quantity: { required: true, type: 'number', min: 1 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: cartItem, error: fetchError } = await supabaseAdmin
      .from('cart_items')
      .select(`
        *,
        products (
          stock_quantity
        )
      `)
      .eq('id', item_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (fetchError || !cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if ((cartItem.products as any).stock_quantity < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      );
    }

    const { data: updatedItem, error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity })
      .eq('id', item_id)
      .select()
      .single();

    if (error) {
      console.error('Update cart error:', error);
      return NextResponse.json(
        { error: 'Failed to update cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Cart updated successfully',
      cartItem: updatedItem,
    });
  } catch (error: any) {
    console.error('Update cart error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const DELETE = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const { searchParams } = new URL(request.url);
    const item_id = searchParams.get('item_id');

    if (!item_id) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('id', item_id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Delete cart item error:', error);
      return NextResponse.json(
        { error: 'Failed to remove from cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Item removed from cart successfully',
    });
  } catch (error: any) {
    console.error('Delete cart item error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
