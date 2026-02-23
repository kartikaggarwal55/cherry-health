import { NextResponse } from "next/server";
import { createClient } from "@libsql/client";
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

  // Test 1: Raw libsql client
  try {
    const client = createClient({
      url: tursoUrl!,
      authToken: tursoToken,
    });
    const result = await client.execute("SELECT COUNT(*) as cnt FROM Provider");
    info.rawLibsqlCount = result.rows[0]?.cnt;
    info.rawLibsqlOk = true;
    client.close();
  } catch (e) {
    info.rawLibsqlError = e instanceof Error ? e.message : String(e);
  }

  // Test 2: Prisma with adapter
  try {
    const adapter = new PrismaLibSQL({
      url: tursoUrl!,
      authToken: tursoToken,
    });
    info.adapterCreated = true;

    const prisma = new PrismaClient({ adapter } as never);
    const count = await prisma.provider.count();
    info.prismaCount = count;
    info.prismaOk = true;
    await prisma.$disconnect();
  } catch (e) {
    info.prismaError = e instanceof Error ? e.message : String(e);
    info.prismaErrorName = e instanceof Error ? e.constructor.name : undefined;
  }

  return NextResponse.json(info);
}
