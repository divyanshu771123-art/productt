import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { data: marts, error } = await supabaseAdmin
      .from('marts')
      .select(`
        *,
        mart_sellers (
          count
        )
      `)
      .eq('is_active', true)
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
}
