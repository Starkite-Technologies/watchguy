-- A price of 0 means "Price on request": the listing shows no price and
-- cannot be reserved online until a real price is set.
ALTER TABLE "Watch" DROP CONSTRAINT "Watch_positive_price";
ALTER TABLE "Watch" ADD CONSTRAINT "Watch_price_not_negative" CHECK (price >= 0);
