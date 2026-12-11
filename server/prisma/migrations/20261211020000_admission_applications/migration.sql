-- Online admission applications from the public homepage
CREATE TABLE "admission_applications" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "dateOfBirth" DATE,
    "gender" TEXT,
    "classApplied" TEXT NOT NULL,
    "previousSchool" TEXT,
    "guardianName" TEXT NOT NULL,
    "relationship" TEXT,
    "guardianPhone" TEXT NOT NULL,
    "guardianEmail" TEXT,
    "address" TEXT,
    "message" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "admission_applications_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "admission_applications_schoolId_status_createdAt_idx" ON "admission_applications"("schoolId", "status", "createdAt");

-- Keep applicant data out of Supabase's public REST API.
ALTER TABLE "admission_applications" ENABLE ROW LEVEL SECURITY;
