import { db, databaseConfigured } from "@/lib/db";
import { apiError, HttpError } from "@/lib/auth";
import { rateLimit } from "@/lib/services";
import { watchName } from "@/lib/seo";

/** Look up a Luxury Time Namibia certificate number. */
export async function GET(req: Request) {
  try {
    if (!databaseConfigured())
      throw new HttpError(503, "Certificate checks are not connected in this preview.");
    await rateLimit(req, "certificate", 20);
    const number = (new URL(req.url).searchParams.get("number") || "")
      .trim()
      .toUpperCase()
      .slice(0, 40);
    if (number.length < 3)
      throw new HttpError(400, "Enter the certificate number.");
    const watch = await db.watch.findFirst({
      where: { certificateNumber: number, isDemo: false },
      select: {
        brand: true,
        model: true,
        reference: true,
        year: true,
        certifiedAt: true,
        availability: true,
        published: true,
        slug: true,
      },
    });
    if (!watch)
      return Response.json(
        { found: false },
        { headers: { "Cache-Control": "no-store" } },
      );
    return Response.json(
      {
        found: true,
        number,
        watch: watchName(watch),
        year: watch.year,
        certifiedAt: watch.certifiedAt,
        url:
          watch.published && watch.availability !== "ARCHIVED"
            ? "/watches/" + watch.slug
            : null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
