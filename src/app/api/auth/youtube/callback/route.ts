import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  encryptSession,
  type YouTubeSession,
} from "@/lib/youtube-oauth";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const state = cookieStore.get("yt_oauth_state")?.value;
  const returnedState = request.nextUrl.searchParams.get("state");

  if (!state || !returnedState || state !== returnedState) {
    return NextResponse.redirect(new URL("/?youtube=error&reason=state", request.url));
  }

  const code = request.nextUrl.searchParams.get("code");
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const redirectUri =
    process.env.YOUTUBE_REDIRECT_URI ??
    new URL("/api/auth/youtube/callback", request.nextUrl.origin).toString();

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?youtube=error&reason=config", request.url));
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    return NextResponse.redirect(new URL("/?youtube=error&reason=token", request.url));
  }

  const tokens = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };

  const channelResponse = await fetch(
    "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true",
    { headers: { Authorization: `Bearer ${tokens.access_token}` } },
  );

  if (!channelResponse.ok) {
    return NextResponse.redirect(new URL("/?youtube=error&reason=channel", request.url));
  }

  const channelData = (await channelResponse.json()) as {
    items?: Array<{
      id: string;
      snippet: { title: string };
      statistics: { subscriberCount: string };
    }>;
  };
  const channel = channelData.items?.[0];

  if (!channel) {
    return NextResponse.redirect(new URL("/?youtube=error&reason=no_channel", request.url));
  }

  const session: YouTubeSession = {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
    channel: {
      id: channel.id,
      title: channel.snippet.title,
      subscriberCount: channel.statistics.subscriberCount,
    },
  };

  const response = NextResponse.redirect(new URL("/?youtube=connected", request.url));
  response.cookies.set("yt_session", encryptSession(session), {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  response.cookies.delete("yt_oauth_state");
  return response;
}
