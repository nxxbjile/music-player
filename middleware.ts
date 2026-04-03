import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const isMutatingApiRoute =
    req.nextUrl.pathname.startsWith("/api") &&
    ["POST", "PATCH", "DELETE"].includes(req.method);

  if (isProtectedRoute(req) || isMutatingApiRoute) {
    await auth.protect();
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
