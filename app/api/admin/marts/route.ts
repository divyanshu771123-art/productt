import { NextRequest, NextResponse } from 'next/server';
import { requireRole, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireRole('admin')(async (request: NextRequest) => {
  try {
    const { data: marts, error } = await supabaseAdmin
      .from('marts')
      .select(`
        *,
        mart_sellers (
          seller_id,
          profiles:seller_id (
            full_name
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fetch marts error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch marts' },
        { status: 500 }
      );
    }

    return NextResponse.json({ marts });
  } catch (error: any) {
    console.error('Get marts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const POST = requireRole('admin')(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { name, description, logo_url, address } = body;

    const validation = validateRequest(
      {
        name: { required: true, type: 'string', minLength: 2 },
        description: { required: true, type: 'string', minLength: 10 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: mart, error } = await supabaseAdmin
      .from('marts')
      .insert({
        name,
        description,
        logo_url,
        address,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error('Create mart error:', error);
      return NextResponse.json(
        { error: 'Failed to create mart' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Mart created successfully',
        mart,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create mart error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
