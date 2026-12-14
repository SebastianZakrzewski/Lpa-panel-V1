"use client";

import Script from "next/script";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import {
  isTurnstileDisabled,
  resolveTurnstileSiteKey,
} from "@/lib/turnstile/config";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId: string) => void;
    };
  }
}

type TurnstileFieldProps = {
  onToken: (token: string | null) => void;
  invalid?: boolean;
  tabIndex?: number;
};

export function TurnstileField({ onToken, invalid, tabIndex = 0 }: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const fieldId = useId();

  const resetWidget = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
    onToken(null);
  }, [onToken]);

  const mountWidget = useCallback(() => {
    if (isTurnstileDisabled()) {
      onToken("local-bypass");
      return;
    }
    if (!window.turnstile || !containerRef.current || widgetIdRef.current) {
      return;
    }
    let siteKey: string;
    try {
      siteKey = resolveTurnstileSiteKey();
    } catch {
      onToken(null);
      return;
    }
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      callback: (token) => onToken(token),
      "error-callback": () => resetWidget(),
      "expired-callback": () => resetWidget(),
    });
  }, [onToken, resetWidget]);

  useEffect(() => {
    if (isTurnstileDisabled()) {
      onToken("local-bypass");
      return;
    }
    if (scriptReady) {
      mountWidget();
    }
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [scriptReady, mountWidget, onToken]);

  return (
    <div data-testid="turnstile-field">
      {!isTurnstileDisabled() && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setScriptReady(true)}
        />
      )}
      <div
        id={fieldId}
        ref={containerRef}
        tabIndex={isTurnstileDisabled() ? -1 : tabIndex}
        aria-invalid={invalid}
        className="min-h-[65px]"
      />
    </div>
  );
}