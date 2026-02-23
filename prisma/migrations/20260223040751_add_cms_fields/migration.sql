-- AlterTable
ALTER TABLE "Service" ADD COLUMN "medicareFacilityRate" REAL;
ALTER TABLE "Service" ADD COLUMN "medicareNonFacilityRate" REAL;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Provider" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "facilityType" TEXT NOT NULL,
    "cmsStarRating" REAL NOT NULL,
    "cmsFacilityId" TEXT,
    "hospitalType" TEXT,
    "ownership" TEXT,
    "emergencyServices" BOOLEAN NOT NULL DEFAULT false,
    "mortalityRating" TEXT,
    "safetyRating" TEXT,
    "readmissionRating" TEXT,
    "patientExpRating" TEXT
);
INSERT INTO "new_Provider" ("cmsStarRating", "facilityType", "id", "location", "name") SELECT "cmsStarRating", "facilityType", "id", "location", "name" FROM "Provider";
DROP TABLE "Provider";
ALTER TABLE "new_Provider" RENAME TO "Provider";
CREATE UNIQUE INDEX "Provider_cmsFacilityId_key" ON "Provider"("cmsFacilityId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
