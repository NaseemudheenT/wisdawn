import type { NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Pages only: not Next's own files, images, icons, sounds or the service worker.
  matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon|manifest|sw\\.js|chess/|sounds/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|wav|ogg|woff2?)$).*)"],
};
