import { NextRequest, NextResponse } from 'next/server';
import { requireRole, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const POST = requireRole('admin')(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { mart_id, seller_id } = body;

    const validation = validateRequest(
      {
        mart_id: { required: true, type: 'string' },
        seller_id: { required: true, type: 'string' },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: mart, error: martError } = await supabaseAdmin
      .from('marts')
      .select('id')
      .eq('id', mart_id)
      .maybeSingle();

    if (martError || !mart) {
      return NextResponse.json(
        { error: 'Mart not found' },
        { status: 404 }
      );
    }

    const { data: seller, error: sellerError } = await supabaseAdmin
      .from('profiles')
      .select('id, role')
      .eq('id', seller_id)
      .maybeSingle();

    if (sellerError || !seller) {
      return NextResponse.json(
        { error: 'Seller not found' },
        { status: 404 }
      );
    }

    if (seller.role !== 'seller') {
      return NextResponse.json(
        { error: 'User is not a seller' },
        { status: 400 }
      );
    }

    const { data: existingAssignment } = await supabaseAdmin
      .from('mart_sellers')
      .select('id')
      .eq('mart_id', mart_id)
      .eq('seller_id', seller_id)
      .maybeSingle();

    if (existingAssignment) {
      return NextResponse.json(
        { error: 'Seller is already assigned to this mart' },
        { status: 400 }
      );
    }

    const { data: assignment, error } = await supabaseAdmin
      .from('mart_sellers')
      .insert({
        mart_id,
        seller_id,
        assigned_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error('Assign seller error:', error);
      return NextResponse.json(
        { error: 'Failed to assign seller' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Seller assigned successfully',
        assignment,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Assign seller error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const DELETE = requireRole('admin')(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const assignmentId = searchParams.get('assignment_id');

    if (!assignmentId) {
      return NextResponse.json(
        { error: 'Assignment ID is required' },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from('mart_sellers')
      .delete()
      .eq('id', assignmentId);

    if (error) {
      console.error('Remove assignment error:', error);
      return NextResponse.json(
        { error: 'Failed to remove assignment' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Seller removed from mart successfully',
    });
  } catch (error: any) {
    console.error('Remove assignment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
