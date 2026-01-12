import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const { Argon2id } = await import("oslo/password");
  const hasher = new Argon2id();
  const hashedPassword = await hasher.hash("adminpassword123");

  const admin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      name: "Admin User",
      hashedPassword,
      role: "ADMIN",
      emailVerified: true,
    },
  });

  console.log("Created admin user:", admin);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
