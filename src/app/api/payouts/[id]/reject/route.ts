import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';
import { RejectPayoutValidator } from '@/validators/payout';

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

    const body = await req.json();

    // Validate the rejection reason
    const parseResult = RejectPayoutValidator.safeParse(body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.issues[0]?.message || 'Invalid input';
      return apiResponse(false, errorMsg, undefined, 400);
    }

    const { decision_reason } = parseResult.data;

    // Fetch the payout
    const payout = await dbClient.payouts.findById(id);
    if (!payout) {
      return apiResponse(false, 'Payout not found', undefined, 404);
    }

    // Verify state transition: can only reject from Submitted
    if (payout.status !== 'Submitted') {
      return apiResponse(
        false,
        `Cannot reject payout. Payout status must be 'Submitted' (current: '${payout.status}')`,
        undefined,
        400
      );
    }

    // Update status to Rejected and save reason
    const updatedPayout = await dbClient.payouts.updateStatus(id, 'Rejected', decision_reason);

    // Create Audit Log
    await dbClient.auditLogs.create({
      payout_id: id,
      action: 'REJECTED',
      performed_by: user.userId,
      old_status: 'Submitted',
      new_status: 'Rejected',
    });

    return apiResponse(true, 'Payout rejected successfully', { payout: updatedPayout });
  });
}
