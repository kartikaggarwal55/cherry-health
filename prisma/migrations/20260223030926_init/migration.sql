-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "InsurancePlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "carrier" TEXT NOT NULL,
    "planType" TEXT NOT NULL,
    "deductible" REAL NOT NULL,
    "deductibleRemaining" REAL NOT NULL,
    "coinsurance" REAL NOT NULL,
    "oopMax" REAL NOT NULL,
    "oopRemaining" REAL NOT NULL,
    CONSTRAINT "InsurancePlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Provider" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "facilityType" TEXT NOT NULL,
    "cmsStarRating" REAL NOT NULL
);

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "cptCode" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ProviderPricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "providerId" TEXT NOT NULL,
    "cptCode" TEXT NOT NULL,
    "negotiatedRate" REAL NOT NULL,
    CONSTRAINT "ProviderPricing_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProviderPricing_cptCode_fkey" FOREIGN KEY ("cptCode") REFERENCES "Service" ("cptCode") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "InsurancePlan_userId_key" ON "InsurancePlan"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Service_cptCode_key" ON "Service"("cptCode");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderPricing_providerId_cptCode_key" ON "ProviderPricing"("providerId", "cptCode");
