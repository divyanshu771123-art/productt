import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireAuth(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const user = (request as any).user;
      const { id } = params;

      const { data: order, error } = await supabaseAdmin
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              images,
              marts (
                name
              )
            ),
            profiles:seller_id (
              full_name
            )
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error || !order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }

      if (user.role === 'buyer' && order.user_id !== user.id) {
        return NextResponse.json(
          { error: 'Forbidden' },
          { status: 403 }
        );
      }

      if (user.role === 'seller') {
        const hasSellerItems = (order.order_items as any[]).some(
          (item) => item.seller_id === user.id
        );
        if (!hasSellerItems) {
          return NextResponse.json(
            { error: 'Forbidden' },
            { status: 403 }
          );
        }
      }

      return NextResponse.json({ order });
    } catch (error: any) {
      console.error('Get order error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);

export const PATCH = requireAuth(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const user = (request as any).user;
      const { id } = params;
      const body = await request.json();
      const { status } = body;

      if (!status) {
        return NextResponse.json(
          { error: 'Status is required' },
          { status: 400 }
        );
      }

      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status' },
          { status: 400 }
        );
      }

      const { data: order, error: fetchError } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (fetchError || !order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }

      if (user.role !== 'admin') {
        return NextResponse.json(
          { error: 'Only admins can update order status' },
          { status: 403 }
        );
      }

      const { error } = await supabaseAdmin
        .from('orders')
        .update({ status })
        .eq('id', id);

      if (error) {
        console.error('Update order error:', error);
        return NextResponse.json(
          { error: 'Failed to update order' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Order status updated successfully',
      });
    } catch (error: any) {
      console.error('Update order error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);
