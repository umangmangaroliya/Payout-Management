import { apiResponse, wrapRouteHandler } from '@/lib/middleware';

export async function POST() {
  return wrapRouteHandler(async () => {
    const response = apiResponse(true, 'Logged out successfully');
    
    // Clear cookie by setting past expiry and max-age=0
    response.headers.set(
      'Set-Cookie',
      'token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    );
    
    return response;
  });
}
