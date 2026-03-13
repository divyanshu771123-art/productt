import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const GET = requireRole('admin')(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = supabaseAdmin
      .from('seller_applications')
      .select(`
        *,
        profiles:user_id (
          full_name,
          phone
        )
      `)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: applications, error } = await query;

    if (error) {
      console.error('Fetch applications error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch applications' },
        { status: 500 }
      );
    }

    return NextResponse.json({ applications });
  } catch (error: any) {
    console.error('Get applications error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
