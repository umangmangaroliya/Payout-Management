import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';
import { CreatePayoutValidator } from '@/validators/payout';

export async function GET(req: Request) {
  return wrapRouteHandler(async () => {
    // Authenticate user (both roles can view all payouts)
    getAuthenticatedUser(req);

    // Extract filters from search params
    const { searchParams } = new URL(req.url);
    const vendor_id = searchParams.get('vendor_id') || undefined;
    const status = searchParams.get('status') || undefined;

    const payouts = await dbClient.payouts.findAll({ vendor_id, status });
    return apiResponse(true, 'Payouts retrieved successfully', { payouts });
  });
}

export async function POST(req: Request) {
  return wrapRouteHandler(async () => {
    // Authenticate user - strictly enforce OPS role
    const user = getAuthenticatedUser(req, ['OPS']);

    const body = await req.json();

    // Validate the input
    const parseResult = CreatePayoutValidator.safeParse(body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.issues[0]?.message || 'Invalid input';
      return apiResponse(false, errorMsg, undefined, 400);
    }

    const { vendor_id, amount, mode, note } = parseResult.data;

    // Check if the vendor exists
    const vendor = await dbClient.vendors.findById(vendor_id);
    if (!vendor) {
      return apiResponse(false, 'Selected vendor does not exist', undefined, 404);
    }

    if (!vendor.is_active) {
      return apiResponse(false, 'Selected vendor is inactive', undefined, 400);
    }

    // Create payout in Draft state
    const newPayout = await dbClient.payouts.create({
      vendor_id,
      amount,
      mode,
      note,
      created_by: user.userId,
    });

    // Write audit log for payout creation
    await dbClient.auditLogs.create({
      payout_id: String(newPayout._id),
      action: 'CREATED',
      performed_by: user.userId,
      old_status: 'None',
      new_status: 'Draft',
    });

    return apiResponse(true, 'Payout created as Draft', { payout: newPayout }, 201);
  });
}
