import { dbClient } from '@/lib/db-client';
import { getAuthenticatedUser, apiResponse, wrapRouteHandler } from '@/lib/middleware';
import { VendorValidator } from '@/validators/vendor';

export async function GET(req: Request) {
  return wrapRouteHandler(async () => {
    // Authenticate the user (any role allowed to view)
    getAuthenticatedUser(req);

    const vendors = await dbClient.vendors.findAll();
    return apiResponse(true, 'Vendors retrieved successfully', { vendors });
  });
}

export async function POST(req: Request) {
  return wrapRouteHandler(async () => {
    // Authenticate the user (both roles allowed to create vendors)
    getAuthenticatedUser(req);

    const body = await req.json();

    // Validate the request body
    const parseResult = VendorValidator.safeParse(body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.issues[0]?.message || 'Invalid input';
      return apiResponse(false, errorMsg, undefined, 400);
    }

    const newVendor = await dbClient.vendors.create({
      name: parseResult.data.name,
      upi_id: parseResult.data.upi_id,
      bank_account: parseResult.data.bank_account,
      ifsc: parseResult.data.ifsc,
      is_active: parseResult.data.is_active,
    });

    return apiResponse(true, 'Vendor created successfully', { vendor: newVendor }, 201);
  });
}
