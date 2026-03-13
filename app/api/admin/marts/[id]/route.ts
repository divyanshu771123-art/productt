import { NextRequest, NextResponse } from 'next/server';
import { requireRole, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireRole('admin')(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const { id } = params;

      const { data: mart, error } = await supabaseAdmin
        .from('marts')
        .select(`
          *,
          mart_sellers (
            id,
            seller_id,
            assigned_at,
            profiles:seller_id (
              full_name,
              phone
            )
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error || !mart) {
        return NextResponse.json(
          { error: 'Mart not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ mart });
    } catch (error: any) {
      console.error('Get mart error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);

export const PATCH = requireRole('admin')(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const { id } = params;
      const body = await request.json();
      const { name, description, logo_url, address, is_active } = body;

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (logo_url !== undefined) updateData.logo_url = logo_url;
      if (address !== undefined) updateData.address = address;
      if (is_active !== undefined) updateData.is_active = is_active;

      const { data: mart, error } = await supabaseAdmin
        .from('marts')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update mart error:', error);
        return NextResponse.json(
          { error: 'Failed to update mart' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Mart updated successfully',
        mart,
      });
    } catch (error: any) {
      console.error('Update mart error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);

export const DELETE = requireRole('admin')(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const { id } = params;

      const { error } = await supabaseAdmin
        .from('marts')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete mart error:', error);
        return NextResponse.json(
          { error: 'Failed to delete mart' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: 'Mart deleted successfully',
      });
    } catch (error: any) {
      console.error('Delete mart error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);
