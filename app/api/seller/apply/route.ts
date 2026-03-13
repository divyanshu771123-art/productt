import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const POST = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;

    if (user.role !== 'buyer') {
      return NextResponse.json(
        { error: 'Only buyers can apply to become sellers' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { business_name, business_description, business_address, tax_id } = body;

    const validation = validateRequest(
      {
        business_name: { required: true, type: 'string', minLength: 2 },
        business_description: { required: true, type: 'string', minLength: 10 },
        business_address: { required: true, type: 'string', minLength: 5 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: existingApplication } = await supabaseAdmin
      .from('seller_applications')
      .select('id, status')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingApplication) {
      if (existingApplication.status === 'pending') {
        return NextResponse.json(
          { error: 'You already have a pending application' },
          { status: 400 }
        );
      }
      if (existingApplication.status === 'approved') {
        return NextResponse.json(
          { error: 'You are already approved as a seller' },
          { status: 400 }
        );
      }
    }

    const { data: application, error } = await supabaseAdmin
      .from('seller_applications')
      .insert({
        user_id: user.id,
        business_name,
        business_description,
        business_address,
        tax_id,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error('Application error:', error);
      return NextResponse.json(
        { error: 'Failed to submit application' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Application submitted successfully',
        application,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Seller application error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

export const GET = requireAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;

    const { data: application, error } = await supabaseAdmin
      .from('seller_applications')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Fetch application error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch application' },
        { status: 500 }
      );
    }

    return NextResponse.json({ application });
  } catch (error: any) {
    console.error('Get application error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
