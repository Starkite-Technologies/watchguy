import { databaseConfigured } from "@/lib/db";
import { checkOrigin, apiError, HttpError } from "@/lib/auth";
import { alertSchema } from "@/lib/validation";
import { rateLimit, verifyBot } from "@/lib/services";
import { limitedJson } from "@/lib/http";
import { addAvailabilityAlert } from "@/lib/orders";

/** "Notify me if it becomes available" on a reserved watch. */
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    if (!databaseConfigured())
      throw new HttpError(503, "Alerts are not connected in this preview.");
    await rateLimit(req, "alert", 10);
    const parsed = alertSchema.safeParse(await limitedJson(req, 4000));
    if (!parsed.success)
      throw new HttpError(400, parsed.error.issues[0].message);
    await verifyBot(parsed.data.botToken, "alert");
    await addAvailabilityAlert(
      parsed.data.watchId,
      parsed.data.email.toLowerCase(),
    );
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
