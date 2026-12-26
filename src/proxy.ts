import type { NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Pages only: not Next's own files, images, icons, sounds, the service worker or the cloud's forwarded calls (/sb).
  matcher: ["/((?!sb/|_next/static|_next/image|favicon|icon|apple-icon|manifest|sw\\.js|sounds/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|wav|ogg|woff2?)$).*)"],
};
