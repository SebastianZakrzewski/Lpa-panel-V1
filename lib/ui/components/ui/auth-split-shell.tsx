"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { AuthViewProvider, type AuthView } from "@/components/ui/auth-view";
import { RibbonFieldGradient } from "@/components/ui/ribbon-field-gradient";
import { ForgotPasswordPage } from "@/components/ui/forgot-password-page";
import { LoginPage } from "@/components/ui/login-page";
import { SignupPage } from "@/components/ui/signup-page";

function viewFromPath(path: string): AuthView {
  if (path.startsWith("/signup")) {
    return "signup";
  }
  if (path.startsWith("/forgot-password")) {
    return "forgot-password";
  }
  return "login";
}

function pathForView(view: AuthView): string {
  switch (view) {
    case "signup":
      return "/signup";
    case "forgot-password":
      return "/forgot-password";
    default:
      return "/login";
  }
}

function AuthFormPanel({ view }: { view: AuthView }) {
  if (view === "signup") {
    return <SignupPage />;
  }
  if (view === "forgot-password") {
    return <ForgotPasswordPage />;
  }
  return <LoginPage />;
}

/** Login and signup stay mounted in one frame. Switching does not wait on a route fetch. */
export function AuthSplitShell() {
  const pathname = usePathname();
  const [view, setView] = useState<AuthView>(() => viewFromPath(pathname));

  useEffect(() => {
    setView(viewFromPath(pathname));
  }, [pathname]);

  useEffect(() => {
    function syncViewFromUrl() {
      setView(viewFromPath(window.location.pathname));
    }
    window.addEventListener("popstate", syncViewFromUrl);
    return () => window.removeEventListener("popstate", syncViewFromUrl);
  }, []);

  const show = (next: AuthView) => {
    setView(next);
    const url = pathForView(next);
    if (window.location.pathname !== url) {
      window.history.pushState(null, "", url);
    }
  };

  return (
    <AuthViewProvider value={show}>
      <div className="flex min-h-screen w-full flex-col bg-[#E8F7FB] lg:h-screen lg:flex-row">
        <div className="relative min-h-[220px] flex-1 overflow-hidden lg:min-h-0">
          <RibbonFieldGradient />
          <div className="absolute top-6 left-6 z-10">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/20 backdrop-blur-sm transition-all hover:bg-black/30"
              aria-label="Wróć na stronę główną"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </Link>
          </div>
        </div>
        <div className="flex flex-1 justify-center overflow-y-auto bg-white">
          <div className="w-full max-w-md px-8 pt-24 pb-10">
            <Suspense>
              <AuthFormPanel view={view} />
            </Suspense>
          </div>
        </div>
      </div>
    </AuthViewProvider>
  );
}
