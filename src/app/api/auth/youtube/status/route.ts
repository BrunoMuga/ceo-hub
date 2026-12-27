import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { decryptSession, encryptSession } from "@/lib/youtube-oauth";

export async function GET() {
  const cookieStore = await cookies();
  let session = decryptSession(cookieStore.get("yt_session")?.value);

  if (!session) {
    return NextResponse.json({ connected: false });
  }

  if (session.expiresAt <= Date.now() && session.refreshToken) {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.YOUTUBE_CLIENT_ID ?? "",
        client_secret: process.env.YOUTUBE_CLIENT_SECRET ?? "",
        refresh_token: session.refreshToken,
        grant_type: "refresh_token",
      }),
    });

    if (tokenResponse.ok) {
      const tokens = (await tokenResponse.json()) as {
        access_token: string;
        expires_in: number;
      };
      session = {
        ...session,
        accessToken: tokens.access_token,
        expiresAt: Date.now() + tokens.expires_in * 1000,
      };
    }
  }

  const response = NextResponse.json({
    connected: true,
    channel: session.channel,
  });

  response.cookies.set("yt_session", encryptSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
