-- CreateTable
CREATE TABLE "Sample" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "collectedAt" DATETIME NOT NULL,
    "sector" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SampleProperty" (
    "sampleId" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    PRIMARY KEY ("sampleId", "value"),
    CONSTRAINT "SampleProperty_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "Sample" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Sample_status_idx" ON "Sample"("status");

-- CreateIndex
CREATE INDEX "Sample_sector_idx" ON "Sample"("sector");

-- CreateIndex
CREATE INDEX "Sample_collectedAt_idx" ON "Sample"("collectedAt");

-- CreateIndex
CREATE INDEX "SampleProperty_value_idx" ON "SampleProperty"("value");
