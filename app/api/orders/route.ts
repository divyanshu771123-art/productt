import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;

    let query = supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          products (
            name,
            images
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (user.role === 'buyer') {
      query = query.eq('user_id', user.id);
    } else if (user.role === 'seller') {
      const { data: sellerOrders } = await supabaseAdmin
        .from('order_items')
        .select('order_id')
        .eq('seller_id', user.id);

      if (sellerOrders && sellerOrders.length > 0) {
        const orderIds = sellerOrders.map((item) => item.order_id);
        query = query.in('id', orderIds);
      } else {
        return NextResponse.json({ orders: [] });
      }
    }

    const { data: orders, error } = await query;

    if (error) {
      console.error('Fetch orders error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch orders' },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders });
  } catch (error: any) {
    console.error('Get orders error:', error);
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
    const { shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country } =
      body;

    const validation = validateRequest(
      {
        shipping_address: { required: true, type: 'string', minLength: 5 },
        shipping_city: { required: true, type: 'string', minLength: 2 },
        shipping_state: { required: true, type: 'string', minLength: 2 },
        shipping_zip: { required: true, type: 'string', minLength: 3 },
        shipping_country: { required: true, type: 'string', minLength: 2 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: cartItems, error: cartError } = await supabaseAdmin
      .from('cart_items')
      .select(`
        *,
        products (
          id,
          seller_id,
          price,
          stock_quantity,
          is_active
        )
      `)
      .eq('user_id', user.id);

    if (cartError || !cartItems || cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    for (const item of cartItems) {
      const product = item.products as any;
      if (!product.is_active) {
        return NextResponse.json(
          { error: `Product ${product.id} is not available` },
          { status: 400 }
        );
      }
      if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for product ${product.id}` },
          { status: 400 }
        );
      }
    }

    const totalAmount = cartItems.reduce((sum, item) => {
      const product = item.products as any;
      return sum + product.price * item.quantity;
    }, 0);

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: totalAmount,
        shipping_address,
        shipping_city,
        shipping_state,
        shipping_zip,
        shipping_country,
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single();

    if (orderError) {
      console.error('Create order error:', orderError);
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      );
    }

    const orderItems = cartItems.map((item) => {
      const product = item.products as any;
      return {
        order_id: order.id,
        product_id: item.product_id,
        seller_id: product.seller_id,
        quantity: item.quantity,
        price: product.price,
        status: 'pending',
      };
    });

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Create order items error:', itemsError);
      await supabaseAdmin.from('orders').delete().eq('id', order.id);
      return NextResponse.json(
        { error: 'Failed to create order items' },
        { status: 500 }
      );
    }

    for (const item of cartItems) {
      const product = item.products as any;
      await supabaseAdmin
        .from('products')
        .update({
          stock_quantity: product.stock_quantity - item.quantity,
        })
        .eq('id', item.product_id);
    }

    await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);

    await supabaseAdmin.from('payments').insert({
      order_id: order.id,
      user_id: user.id,
      amount: totalAmount,
      payment_method: 'card',
      status: 'completed',
    });

    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'completed' })
      .eq('id', order.id);

    return NextResponse.json(
      {
        message: 'Order created successfully',
        order,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
