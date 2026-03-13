import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './auth';
import { supabaseAdmin } from './supabase';
import { UserRole } from './database.types';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(identifier: string, limit: number = 5, windowMs: number = 60000): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(identifier);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (userLimit.count >= limit) {
    return false;
  }

  userLimit.count++;
  return true;
}

export async function authenticateRequest(
  request: NextRequest
): Promise<{ user: any; error?: string }> {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { user: null, error: 'No token provided' };
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  if (!decoded) {
    return { user: null, error: 'Invalid token' };
  }

  const { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', decoded.id)
    .maybeSingle();

  if (error || !profile) {
    return { user: null, error: 'User not found' };
  }

  return { user: profile };
}

export function requireAuth(handler: Function) {
  return async (request: NextRequest, context?: any) => {
    const { user, error } = await authenticateRequest(request);

    if (error || !user) {
      return NextResponse.json(
        { error: error || 'Unauthorized' },
        { status: 401 }
      );
    }

    (request as any).user = user;
    return handler(request, context);
  };
}

export function requireRole(...roles: UserRole[]) {
  return (handler: Function) => {
    return requireAuth(async (request: NextRequest, context?: any) => {
      const user = (request as any).user;

      if (!roles.includes(user.role)) {
        return NextResponse.json(
          { error: 'Forbidden: Insufficient permissions' },
          { status: 403 }
        );
      }

      return handler(request, context);
    });
  };
}

export function validateRequest(schema: any, data: any): { valid: boolean; errors?: string[] } {
  const errors: string[] = [];

  for (const [key, rules] of Object.entries(schema)) {
    const value = data[key];
    const ruleSet = rules as any;

    if (ruleSet.required && !value) {
      errors.push(`${key} is required`);
      continue;
    }

    if (value && ruleSet.type) {
      const valueType = typeof value;
      if (valueType !== ruleSet.type) {
        errors.push(`${key} must be of type ${ruleSet.type}`);
      }
    }

    if (value && ruleSet.minLength && value.length < ruleSet.minLength) {
      errors.push(`${key} must be at least ${ruleSet.minLength} characters`);
    }

    if (value && ruleSet.maxLength && value.length > ruleSet.maxLength) {
      errors.push(`${key} must be at most ${ruleSet.maxLength} characters`);
    }

    if (value && ruleSet.pattern && !ruleSet.pattern.test(value)) {
      errors.push(`${key} has invalid format`);
    }

    if (value && ruleSet.min !== undefined && value < ruleSet.min) {
      errors.push(`${key} must be at least ${ruleSet.min}`);
    }

    if (value && ruleSet.max !== undefined && value > ruleSet.max) {
      errors.push(`${key} must be at most ${ruleSet.max}`);
    }
  }

  return { valid: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
}
