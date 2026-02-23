import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

export async function GET() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;
  const dbUrl = process.env.DATABASE_URL;

  const info: Record<string, unknown> = {
    hasTursoUrl: !!tursoUrl,
    tursoUrlPrefix: tursoUrl ? tursoUrl.substring(0, 30) + "..." : "MISSING",
    hasTursoToken: !!tursoToken,
    tokenLength: tursoToken ? tursoToken.length : 0,
    databaseUrl: dbUrl,
  };

  try {
    const adapter = new PrismaLibSQL({
      url: tursoUrl!,
      authToken: tursoToken,
    });
    info.adapterCreated = true;

    const prisma = new PrismaClient({ adapter } as never);
    const count = await prisma.provider.count();
    info.providerCount = count;
    info.connectionOk = true;
    await prisma.$disconnect();
  } catch (e) {
    info.error = e instanceof Error ? e.message : String(e);
    info.errorStack = e instanceof Error ? e.stack?.split("\n").slice(0, 5) : undefined;
  }

  return NextResponse.json(info);
}
