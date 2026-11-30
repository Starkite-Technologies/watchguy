import { after } from "next/server";
import { databaseConfigured } from "@/lib/db";
import { checkOrigin, apiError, HttpError } from "@/lib/auth";
import { reserveSchema } from "@/lib/validation";
import { rateLimit, verifyBot } from "@/lib/services";
import { limitedJson } from "@/lib/http";
import { tryFlushEmail } from "@/lib/email";
import { reserveWatch } from "@/lib/orders";

/** Reserve a watch. Returns the order reference and payment details. */
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    if (!databaseConfigured())
      throw new HttpError(
        503,
        "Reservations are not connected in this preview. Nothing has been reserved.",
      );
    await rateLimit(req, "reserve", 6);
    const parsed = reserveSchema.safeParse(await limitedJson(req, 8000));
    if (!parsed.success)
      throw new HttpError(400, parsed.error.issues[0].message);
    const { botToken, website, terms, ...input } = parsed.data;
    await verifyBot(botToken, "reserve");
    const order = await reserveWatch(input);
    after(async () => {
      await tryFlushEmail();
    });
    return Response.json({ success: true, order }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
