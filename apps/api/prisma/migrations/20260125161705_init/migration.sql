-- CreateEnum
CREATE TYPE "DeliveryType" AS ENUM ('HOME', 'BUREAU');

-- AlterTable
ALTER TABLE "AdminUser" ADD COLUMN     "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lockedUntil" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "CustomRequest" ADD COLUMN     "bureauName" TEXT,
ADD COLUMN     "deliveryType" "DeliveryType" NOT NULL DEFAULT 'HOME';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "bureauName" TEXT,
ADD COLUMN     "deliveryType" "DeliveryType" NOT NULL DEFAULT 'HOME',
ALTER COLUMN "address" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "defaultShippingFeeBureau" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "shippingFeesBureau" JSONB;
