-- CreateTable
CREATE TABLE "Company" (
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "industry" TEXT,
    "profile" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("symbol")
);
