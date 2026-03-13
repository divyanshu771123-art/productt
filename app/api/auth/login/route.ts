import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { generate2FACode, get2FAExpiry } from '@/lib/auth';
import { validateRequest, rateLimit } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';

    if (!rateLimit(`login:${clientIp}`, 5, 300000)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    const validation = validateRequest(
      {
        email: { required: true, type: 'string' },
        password: { required: true, type: 'string' },
      },
      body
    );

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    const code = generate2FACode();
    const expiresAt = get2FAExpiry();

    const { error: tfaError } = await supabaseAdmin.from('two_factor_auth').insert({
      user_id: profile.id,
      code,
      expires_at: expiresAt.toISOString(),
    });

    if (tfaError) {
      console.error('2FA error:', tfaError);
      return NextResponse.json(
        { error: 'Failed to generate 2FA code' },
        { status: 500 }
      );
    }

    console.log(`2FA Code for ${email}: ${code}`);

    return NextResponse.json({
      message: '2FA code sent',
      userId: profile.id,
      require2FA: true,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
