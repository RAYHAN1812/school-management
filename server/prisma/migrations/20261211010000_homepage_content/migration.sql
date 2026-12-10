-- Editable homepage content
ALTER TABLE "school_details" ADD COLUMN "homepage" JSONB;

-- Database fallback for school-content images (used when Supabase Storage is not configured)
CREATE TABLE "site_assets" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "site_assets_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "site_assets_path_key" ON "site_assets"("path");
CREATE INDEX "site_assets_schoolId_idx" ON "site_assets"("schoolId");

-- Keep the new table out of Supabase's public REST API (see 20261211000000_enable_rls).
ALTER TABLE "site_assets" ENABLE ROW LEVEL SECURITY;
