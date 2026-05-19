import { verifyToken, TokenPayload } from './jwt';

export class AuthError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Parses and verifies the JWT 'token' cookie, enforcing optional role criteria.
 */
export function getAuthenticatedUser(req: Request, roles?: ('OPS' | 'FINANCE')[]): TokenPayload {
  const token = req.headers.get('cookie')?.match(/token=([^;]+)/)?.[1];

  if (!token) {
    throw new AuthError('Authentication required', 401);
  }

  const payload = verifyToken(token);
  if (!payload) {
    throw new AuthError('Session expired or invalid token', 401);
  }

  if (roles && !roles.includes(payload.role)) {
    throw new AuthError(`Access denied: required role ${roles.join(' or ')}`, 403);
  }

  return payload;
}

/**
 * Consistent success/error response formatter.
 */
export function apiResponse(success: boolean, message: string, data?: any, status = 200) {
  return Response.json(
    {
      success,
      message,
      data: data ?? {},
    },
    { status }
  );
}

/**
 * Wraps Route Handler logic to catch auth and unexpected errors automatically.
 */
export async function wrapRouteHandler(handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error: any) {
    console.error('API Error:', error);
    const status = error instanceof AuthError ? error.status : 500;
    const msg = error.message || 'Internal Server Error';
    return apiResponse(false, msg, undefined, status);
  }
}
