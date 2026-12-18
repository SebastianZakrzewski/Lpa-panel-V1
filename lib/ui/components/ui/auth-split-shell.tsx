"use client";

import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { AuthViewProvider, type AuthView } from "@/components/ui/auth-view";
import { ForgotPasswordPage } from "@/components/ui/forgot-password-page";
import { LoginLogoGlow } from "@/components/ui/login-logo-glow";
import glowStyles from "@/components/ui/login-logo-glow.module.css";
import { LoginPage } from "@/components/ui/login-page";
import { SignupPage } from "@/components/ui/signup-page";
import { SkipToMainLink } from "@/components/ui/skip-to-main-link";

const authGateHeroArtSrc = "/images/login/login-panel-bez-logo.webp";
const authGateHeroPanelClassName =
  "relative w-full shrink-0 overflow-hidden bg-[#E8F7FB] aspect-[3/2] max-h-[min(40vh,280px)] min-h-[200px] sm:aspect-[5/3] sm:max-h-[min(42vh,300px)] lg:aspect-auto lg:max-h-none lg:min-h-0 lg:flex-1";
const authGateHeroImageMobileClassName = "object-cover object-[50%_36%] lg:hidden";
const authGateHeroImageDesktopClassName =
  "hidden object-cover object-[50%_32%] lg:block";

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
  const stageRef = useRef<HTMLDivElement>(null);
  const glowStarted = useRef(false);
  const [view, setView] = useState<AuthView>(() => viewFromPath(pathname));
  const [glowReady, setGlowReady] = useState(false);

  const armGlow = useCallback(() => {
    if (glowStarted.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    glowStarted.current = true;
    setGlowReady(true);
  }, []);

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

  useEffect(() => {
    const images = stageRef.current?.querySelectorAll("img");
    if (!images) return;
    for (const image of images) {
      if (image.complete && image.naturalWidth > 0) {
        armGlow();
        return;
      }
    }
  }, [armGlow]);

  const show = (next: AuthView) => {
    setView(next);
    const url = pathForView(next);
    if (window.location.pathname !== url) {
      window.history.pushState(null, "", url);
    }
  };

  return (
    <AuthViewProvider value={show}>
      <SkipToMainLink />
      <div className="flex min-h-screen w-full flex-col bg-[#E8F7FB] lg:h-screen lg:flex-row">
        <div ref={stageRef} className={`${authGateHeroPanelClassName} ${glowStyles.stage}`}>
          <Image
            src={authGateHeroArtSrc}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className={authGateHeroImageMobileClassName}
            onLoad={armGlow}
          />
          <Image
            src={authGateHeroArtSrc}
            alt=""
            fill
            priority
            quality={90}
            sizes="50vw"
            className={authGateHeroImageDesktopClassName}
            onLoad={armGlow}
          />
          <div className={`${glowStyles.art} ${glowStyles.artMobile} lg:hidden`}>
            <LoginLogoGlow variant="mobile" enabled={glowReady} />
          </div>
          <div className={`${glowStyles.art} ${glowStyles.artDesktop} hidden lg:block`}>
            <LoginLogoGlow variant="desktop" enabled={glowReady} />
          </div>
          <div className="absolute top-4 left-4 z-10 sm:top-6 sm:left-6">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/20 backdrop-blur-sm transition-all hover:bg-black/30"
              aria-label="Wróć na stronę główną"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </Link>
          </div>
        </div>
        <div className="flex flex-1 justify-center overflow-y-auto bg-white lg:items-center">
          <main id="main-content" className="w-full max-w-md px-8 pt-16 pb-10 sm:pt-20 sm:pb-12 lg:py-14">
            <Suspense>
              <AuthFormPanel view={view} />
            </Suspense>
          </main>
        </div>
      </div>
    </AuthViewProvider>
  );
}
