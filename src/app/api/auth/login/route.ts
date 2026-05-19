import { dbClient } from '@/lib/db-client';
import { signToken } from '@/lib/jwt';
import { apiResponse, wrapRouteHandler } from '@/lib/middleware';
import { LoginValidator } from '@/validators/auth';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  return wrapRouteHandler(async () => {
    const body = await req.json();
    
    // Validate request body
    const parseResult = LoginValidator.safeParse(body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.issues[0]?.message || 'Invalid input';
      return apiResponse(false, errorMsg, undefined, 400);
    }

    const { email, password } = parseResult.data;

    // Fetch user from DB
    const user = await dbClient.users.findByEmail(email);
    if (!user) {
      return apiResponse(false, 'Invalid email or password', undefined, 401);
    }

    // Verify password
    const isPasswordMatch = bcrypt.compareSync(password, user.password);
    if (!isPasswordMatch) {
      return apiResponse(false, 'Invalid email or password', undefined, 401);
    }

    // Generate JWT token
    const token = signToken({
      userId: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    // Create response and set cookie
    const response = apiResponse(
      true,
      'Login successful',
      {
        user: {
          id: String(user._id),
          email: user.email,
          role: user.role,
          name: user.name,
        },
      }
    );

    // Set cookie headers
    response.headers.set(
      'Set-Cookie',
      `token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`
    );

    return response;
  });
}
