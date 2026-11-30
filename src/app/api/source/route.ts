import { after } from "next/server";
import { db, databaseConfigured } from "@/lib/db";
import { checkOrigin, apiError, HttpError } from "@/lib/auth";
import { sourceSchema } from "@/lib/validation";
import { rateLimit, verifyBot } from "@/lib/services";
import { limitedJson } from "@/lib/http";
import { adminRecipients, tryFlushEmail } from "@/lib/email";

/** "Looking for something specific?" requests, saved as enquiries. */
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    if (!databaseConfigured())
      throw new HttpError(
        503,
        "Requests are not connected in this preview. Nothing has been sent.",
      );
    await rateLimit(req, "source", 6);
    const parsed = sourceSchema.safeParse(await limitedJson(req, 8000));
    if (!parsed.success)
      throw new HttpError(400, parsed.error.issues[0].message);
    const v = parsed.data;
    await verifyBot(v.botToken, "source");
    const message = [
      `Looking for: ${[v.brand, v.model].filter(Boolean).join(" ")}`,
      v.budget ? `Budget: ${v.budget}` : "",
      v.notes ? `Notes: ${v.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    await db.$transaction(async (tx) => {
      const record = await tx.enquiry.create({
        data: {
          name: v.name,
          email: v.email,
          phone: v.phone || null,
          message,
          kind: "SOURCE",
        },
      });
      const to = adminRecipients();
      if (to.length)
        await tx.emailOutbox.createMany({
          data: to.map((address) => ({
            to: address,
            subject: "Source a watch: " + [v.brand, v.model].filter(Boolean).join(" "),
            text:
              `${v.name} (${v.email}${v.phone ? ", " + v.phone : ""}) asked us to find a watch.\n\n` +
              message +
              `\n\nOpen admin: ${process.env.APP_ORIGIN}/admin (request ${record.id})`,
          })),
        });
    });
    after(async () => {
      await tryFlushEmail();
    });
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
