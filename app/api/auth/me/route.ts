import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';

export const GET = requireAuth(async (request: NextRequest) => {
  const user = (request as any).user;

  return NextResponse.json({
    user: {
      id: user.id,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      avatar_url: user.avatar_url,
    },
  });
});
