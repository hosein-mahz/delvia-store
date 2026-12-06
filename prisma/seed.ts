import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { BRAND_CONFIG, VERTICALS } from "../src/config/brand.config";

const prisma = new PrismaClient();

async function main() {
  const colors = BRAND_CONFIG.colors;

  for (const vertical of VERTICALS) {
    const brand = BRAND_CONFIG.sub[vertical];

    await prisma.brand.upsert({
      where: { vertical },
      update: {
        faName: brand.fa,
        enName: brand.en,
        pronunciationFa: brand.pronunciationFa,
        pronunciationEn: brand.pronunciationEn,
        lockupFa: brand.lockupFa,
        lockupEn: brand.lockupEn,
        prefixFa: brand.prefixFa,
        prefixEn: brand.prefixEn,
        taglineFa: brand.taglineFa,
        taglineEn: brand.taglineEn,
        monogram: brand.monogram,
        logoLight: brand.logoLight,
        logoDark: brand.logoDark,
        colorsJson: colors,
      },
      create: {
        vertical,
        parentId: null,
        faName: brand.fa,
        enName: brand.en,
        pronunciationFa: brand.pronunciationFa,
        pronunciationEn: brand.pronunciationEn,
        lockupFa: brand.lockupFa,
        lockupEn: brand.lockupEn,
        prefixFa: brand.prefixFa,
        prefixEn: brand.prefixEn,
        taglineFa: brand.taglineFa,
        taglineEn: brand.taglineEn,
        monogram: brand.monogram,
        logoLight: brand.logoLight,
        logoDark: brand.logoDark,
        colorsJson: colors,
      },
    });
  }

  const ownerEmail = process.env.SEED_OWNER_EMAIL?.trim() || "owner@example.com";
  const ownerPassword =
    process.env.SEED_OWNER_PASSWORD?.trim() || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(ownerPassword, 12);

  await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {
      name: "Owner",
      passwordHash,
      role: "OWNER",
    },
    create: {
      email: ownerEmail,
      name: "Owner",
      passwordHash,
      role: "OWNER",
    },
  });

  if (process.env.NODE_ENV === "production") {
    console.warn("Skipping the local E2E customer account seed in production.");
  } else {
    const customerEmail = "customer@example.com";
    const customerPasswordHash = await bcrypt.hash("Customer123!", 12);
    await prisma.user.upsert({
      where: { email: customerEmail },
      update: { name: "Test Customer", passwordHash: customerPasswordHash, role: "CUSTOMER" },
      create: {
        email: customerEmail,
        name: "Test Customer",
        passwordHash: customerPasswordHash,
        role: "CUSTOMER",
      },
    });
    console.log(`Seeded E2E customer ${customerEmail} (local development only).`);
  }

  console.log(`Seeded ${VERTICALS.length} brand rows and owner ${ownerEmail}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });