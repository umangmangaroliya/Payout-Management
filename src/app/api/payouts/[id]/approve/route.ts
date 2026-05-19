import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(req: Request, context: RouteContext) {
  return wrapRouteHandler(async () => {
    // Authenticate user - strictly enforce FINANCE role
    const user = getAuthenticatedUser(req, ['FINANCE']);

    const { id } = await context.params;

    // Fetch the payout
    const payout = await dbClient.payouts.findById(id);
    if (!payout) {
      return apiResponse(false, 'Payout not found', undefined, 404);
    }

    // Verify state transition: can only approve from Submitted
    if (payout.status !== 'Submitted') {
      return apiResponse(
        false,
        `Cannot approve payout. Payout status must be 'Submitted' (current: '${payout.status}')`,
        undefined,
        400
      );
    }

    // Update status to Approved
    const updatedPayout = await dbClient.payouts.updateStatus(id, 'Approved');

    // Create Audit Log
    await dbClient.auditLogs.create({
      payout_id: id,
      action: 'APPROVED',
      performed_by: user.userId,
      old_status: 'Submitted',
      new_status: 'Approved',
    });

    return apiResponse(true, 'Payout approved successfully', { payout: updatedPayout });
  });
}
