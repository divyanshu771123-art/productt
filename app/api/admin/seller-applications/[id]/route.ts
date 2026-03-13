import { NextRequest, NextResponse } from 'next/server';
import { requireRole, validateRequest } from '@/lib/middleware';
import { supabaseAdmin } from '@/lib/supabase';

export const PATCH = requireRole('admin')(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    try {
      const user = (request as any).user;
      const { id } = params;
      const body = await request.json();
      const { status, rejection_reason } = body;

      const validation = validateRequest(
        {
          status: { required: true, type: 'string' },
        },
        body
      );

      if (!validation.valid) {
        return NextResponse.json(
          { error: 'Validation failed', details: validation.errors },
          { status: 400 }
        );
      }

      if (!['approved', 'rejected'].includes(status)) {
        return NextResponse.json(
          { error: 'Status must be approved or rejected' },
          { status: 400 }
        );
      }

      if (status === 'rejected' && !rejection_reason) {
        return NextResponse.json(
          { error: 'Rejection reason is required' },
          { status: 400 }
        );
      }

      const { data: application, error: fetchError } = await supabaseAdmin
        .from('seller_applications')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (fetchError || !application) {
        return NextResponse.json(
          { error: 'Application not found' },
          { status: 404 }
        );
      }

      if (application.status !== 'pending') {
        return NextResponse.json(
          { error: 'Application has already been reviewed' },
          { status: 400 }
        );
      }

      const { error: updateError } = await supabaseAdmin
        .from('seller_applications')
        .update({
          status,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: status === 'rejected' ? rejection_reason : null,
        })
        .eq('id', id);

      if (updateError) {
        console.error('Update application error:', updateError);
        return NextResponse.json(
          { error: 'Failed to update application' },
          { status: 500 }
        );
      }

      if (status === 'approved') {
        const { error: roleError } = await supabaseAdmin
          .from('profiles')
          .update({ role: 'seller' })
          .eq('id', application.user_id);

        if (roleError) {
          console.error('Update role error:', roleError);
          return NextResponse.json(
            { error: 'Failed to update user role' },
            { status: 500 }
          );
        }
      }

      return NextResponse.json({
        message: `Application ${status} successfully`,
      });
    } catch (error: any) {
      console.error('Review application error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);
