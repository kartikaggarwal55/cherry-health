import { NextResponse } from "next/server";
import { createClient } from "@libsql/client";

export async function GET() {
  const tursoUrl = process.env.TURSO_DATABASE_URL ?? "";
  const tursoToken = process.env.TURSO_AUTH_TOKEN ?? "";

  const info: Record<string, unknown> = {
    tursoUrlFull: tursoUrl,
    tursoUrlLength: tursoUrl.length,
    tursoUrlBytes: Array.from(tursoUrl).map(c => c.charCodeAt(0)),
    tokenLength: tursoToken.length,
    tokenLastChars: tursoToken.slice(-5),
  };

  // Try with trimmed URL
  const trimmedUrl = tursoUrl.trim();
  const trimmedToken = tursoToken.trim();
  info.trimmedUrlLength = trimmedUrl.length;
  info.trimmedTokenLength = trimmedToken.length;

  try {
    const client = createClient({
      url: trimmedUrl,
      authToken: trimmedToken,
    });
    const result = await client.execute("SELECT COUNT(*) as cnt FROM Provider");
    info.count = result.rows[0]?.cnt;
    info.ok = true;
    client.close();
  } catch (e) {
    info.error = e instanceof Error ? e.message : String(e);
  }

  return NextResponse.json(info);
}
