import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';

export async function GET(req: Request) {
  return wrapRouteHandler(async () => {
    // Authenticate the user from headers/cookie
    const userPayload = getAuthenticatedUser(req);
    
    return apiResponse(true, 'Session active', {
      user: {
        id: userPayload.userId,
        email: userPayload.email,
        role: userPayload.role,
        name: userPayload.name,
      },
    });
  });
}
