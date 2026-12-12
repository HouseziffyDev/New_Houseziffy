-- CreateEnum
CREATE TYPE "ListingPurpose" AS ENUM ('SALE', 'RENT', 'LEASE');

-- AlterTable
ALTER TABLE "Property" ADD COLUMN     "address" TEXT,
ADD COLUMN     "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "areaSqft" DOUBLE PRECISION,
ADD COLUMN     "balconies" INTEGER,
ADD COLUMN     "bathrooms" INTEGER,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "furnishing" TEXT,
ADD COLUMN     "leaseAmount" TEXT,
ADD COLUMN     "listingPurpose" "ListingPurpose" NOT NULL DEFAULT 'SALE',
ADD COLUMN     "locality" TEXT,
ADD COLUMN     "monthlyRent" TEXT,
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "salePrice" TEXT,
ADD COLUMN     "securityDeposit" TEXT,
ADD COLUMN     "state" TEXT;
