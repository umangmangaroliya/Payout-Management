import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(req: Request, context: RouteContext) {
  return wrapRouteHandler(async () => {
    // Authenticate user (both roles can view payout details)
    getAuthenticatedUser(req);

    const { id } = await context.params;

    // Fetch the payout
    const payout = await dbClient.payouts.findById(id);
    if (!payout) {
      return apiResponse(false, 'Payout not found', undefined, 404);
    }

    // Fetch associated audit logs
    const auditLogs = await dbClient.auditLogs.findByPayoutId(id);

    return apiResponse(true, 'Payout details retrieved successfully', {
      payout,
      auditLogs,
    });
  });
}
