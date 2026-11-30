-- Reservations, orders, availability alerts and fuller watch specs.
-- Sold watches stay published (shown with a Sold tag); only archived ones must be hidden.
ALTER TABLE "Watch" DROP CONSTRAINT "Watch_terminal_unpublished";
ALTER TABLE "Watch" ADD CONSTRAINT "Watch_archived_unpublished" CHECK (availability <> 'ARCHIVED' OR published = false);
-- Deposit settings stay sensible.
ALTER TABLE "Watch" ADD CONSTRAINT "Watch_deposit_range" CHECK ("depositPercent" BETWEEN 1 AND 100 AND "depositHoldDays" BETWEEN 1 AND 60);

CREATE TYPE "OrderStatus" AS ENUM ('RESERVED', 'PAID', 'EXPIRED', 'CANCELLED');

ALTER TABLE "Watch" ADD COLUMN "paulosNote" TEXT;
ALTER TABLE "Watch" ADD COLUMN "bezel" TEXT;
ALTER TABLE "Watch" ADD COLUMN "crystal" TEXT;
ALTER TABLE "Watch" ADD COLUMN "caseback" TEXT;
ALTER TABLE "Watch" ADD COLUMN "calibre" TEXT;
ALTER TABLE "Watch" ADD COLUMN "powerReserve" TEXT;
ALTER TABLE "Watch" ADD COLUMN "certificateNumber" TEXT;
ALTER TABLE "Watch" ADD COLUMN "certifiedAt" TIMESTAMP(3);
ALTER TABLE "Watch" ADD COLUMN "depositMode" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Watch" ADD COLUMN "depositPercent" INTEGER NOT NULL DEFAULT 10;
ALTER TABLE "Watch" ADD COLUMN "depositHoldDays" INTEGER NOT NULL DEFAULT 7;
ALTER TABLE "Watch" ADD COLUMN "soldAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "Watch_certificateNumber_key" ON "Watch"("certificateNumber");

ALTER TABLE "WatchImage" ADD COLUMN "alt" TEXT;

ALTER TABLE "Enquiry" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'ENQUIRY';
ALTER TABLE "Enquiry" ADD COLUMN "offerAmount" DECIMAL(14,2);

CREATE TABLE "Order" (
    "id" UUID NOT NULL,
    "number" SERIAL NOT NULL,
    "watchId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "depositAmount" DECIMAL(14,2),
    "status" "OrderStatus" NOT NULL DEFAULT 'RESERVED',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "termsAcceptedAt" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "paidById" UUID,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");
CREATE INDEX "Order_status_expiresAt_idx" ON "Order"("status", "expiresAt");
CREATE INDEX "Order_watchId_idx" ON "Order"("watchId");
-- At most one open (reserved or paid) order per watch.
CREATE UNIQUE INDEX "Order_one_open_per_watch" ON "Order"("watchId") WHERE "status" IN ('RESERVED', 'PAID');
ALTER TABLE "Order" ADD CONSTRAINT "Order_watchId_fkey" FOREIGN KEY ("watchId") REFERENCES "Watch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "AvailabilityAlert" (
    "id" UUID NOT NULL,
    "watchId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notifiedAt" TIMESTAMP(3),
    CONSTRAINT "AvailabilityAlert_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AvailabilityAlert_watchId_email_key" ON "AvailabilityAlert"("watchId", "email");
ALTER TABLE "AvailabilityAlert" ADD CONSTRAINT "AvailabilityAlert_watchId_fkey" FOREIGN KEY ("watchId") REFERENCES "Watch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Contact details: reception@ on luxurytimenamibia.com, appointment-only address.
UPDATE "SiteContent"
SET "content" = jsonb_set(
      jsonb_set("content"::jsonb, '{contactEmail}', '"reception@luxurytimenamibia.com"'),
      '{location}', '"Windhoek, by appointment"'),
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'home';

-- New homepage copy (editable in admin under Homepage content).
UPDATE "SiteContent"
SET "content" = "content"::jsonb || jsonb_build_object(
      'heroTitle', 'Fine watches, honestly described. Inspected, certified, ready to wear.',
      'heroSubtitle', 'Every watch is hand-selected, checked by our watchmaker, serviced where required and certified by Luxury Time Namibia before it is listed. Prices in N$, reserve online, viewings in Windhoek by appointment.',
      'aboutTitle', 'Meet Paulo, The Watch Guy',
      'aboutText', 'Luxury Time Namibia is run by Paulo in Windhoek, known on Instagram as The Watch Guy. Every watch on this site is hand-selected by him, and you deal with him directly, whether you are buying, selling or looking for something specific.'),
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'home';
