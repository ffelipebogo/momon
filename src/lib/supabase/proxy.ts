import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { GUEST_PATHS, isPrivatePath } from "@/lib/auth/paths";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

function redirectKeepingSession(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) to.headers.set(header, value);
  }
  return to;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, key } = getSupabasePublicEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([header, value]) => {
          supabaseResponse.headers.set(header, value);
        });
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const pathname = request.nextUrl.pathname;
  const signedIn = Boolean(data?.claims);

  if (!signedIn && isPrivatePath(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/entrar";
    redirectUrl.search = "";
    if (pathname !== "/comecar") redirectUrl.searchParams.set("next", pathname);
    return redirectKeepingSession(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  if (signedIn && GUEST_PATHS.includes(pathname as (typeof GUEST_PATHS)[number])) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/inicio";
    redirectUrl.search = "";
    return redirectKeepingSession(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  return supabaseResponse;
}
