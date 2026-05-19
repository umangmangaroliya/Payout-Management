import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(req: Request, context: RouteContext) {
  return wrapRouteHandler(async () => {
    // Authenticate user - strictly enforce OPS role
    const user = getAuthenticatedUser(req, ['OPS']);

    const { id } = await context.params;

    // Fetch the payout
    const payout = await dbClient.payouts.findById(id);
    if (!payout) {
      return apiResponse(false, 'Payout not found', undefined, 404);
    }

    // Verify state transition: can only submit from Draft
    if (payout.status !== 'Draft') {
      return apiResponse(
        false,
        `Cannot submit payout. Payout status must be 'Draft' (current: '${payout.status}')`,
        undefined,
        400
      );
    }

    // Update status to Submitted
    const updatedPayout = await dbClient.payouts.updateStatus(id, 'Submitted');

    // Create Audit Log
    await dbClient.auditLogs.create({
      payout_id: id,
      action: 'SUBMITTED',
      performed_by: user.userId,
      old_status: 'Draft',
      new_status: 'Submitted',
    });

    return apiResponse(true, 'Payout submitted successfully', { payout: updatedPayout });
  });
}
