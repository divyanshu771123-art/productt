import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { generateToken } from '@/lib/auth';
import { validateRequest, rateLimit } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';

    if (!rateLimit(`2fa:${clientIp}`, 5, 300000)) {
      return NextResponse.json(
        { error: 'Too many verification attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { userId, code } = body;

    const validation = validateRequest(
      {
        userId: { required: true, type: 'string' },
        code: { required: true, type: 'string', minLength: 6, maxLength: 6 },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: tfaRecord, error: tfaError } = await supabaseAdmin
      .from('two_factor_auth')
      .select('*')
      .eq('user_id', userId)
      .eq('code', code)
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tfaError || !tfaRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired 2FA code' },
        { status: 401 }
      );
    }

    const now = new Date();
    const expiresAt = new Date(tfaRecord.expires_at);

    if (now > expiresAt) {
      return NextResponse.json(
        { error: 'Code has expired. Please login again.' },
        { status: 401 }
      );
    }

    await supabaseAdmin
      .from('two_factor_auth')
      .update({ verified: true })
      .eq('id', tfaRecord.id);

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const token = generateToken(profile);

    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: profile.id,
        full_name: profile.full_name,
        role: profile.role,
        avatar_url: profile.avatar_url,
      },
    });
  } catch (error: any) {
    console.error('2FA verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
