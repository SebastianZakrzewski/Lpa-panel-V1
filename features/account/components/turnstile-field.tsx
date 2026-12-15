"use client";

import Script from "next/script";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import {
  isTurnstileDisabled,
  resolveTurnstileSiteKey,
} from "@/lib/turnstile/config";
import { createTurnstileErrorHandler } from "@/lib/turnstile/error-reset";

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

export type TurnstileFieldHandle = {
  resetAfterFailure: () => void;
};

type TurnstileFieldProps = {
  onToken: (token: string | null) => void;
  invalid?: boolean;
  tabIndex?: number;
};

export const TurnstileField = forwardRef<TurnstileFieldHandle, TurnstileFieldProps>(
  function TurnstileField({ onToken, invalid, tabIndex = 0 }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const [scriptReady, setScriptReady] = useState(false);
    const fieldId = useId();

    const resetTurnstileWidget = useCallback(() => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }, []);

    const errorHandlersRef = useRef<ReturnType<typeof createTurnstileErrorHandler> | null>(null);
    if (!errorHandlersRef.current) {
      errorHandlersRef.current = createTurnstileErrorHandler(() => {
        resetTurnstileWidget();
      });
    }
    const errorHandlers = errorHandlersRef.current;

    const resetAfterFailure = useCallback(() => {
      onToken(null);
      resetTurnstileWidget();
    }, [onToken, resetTurnstileWidget]);

    useImperativeHandle(ref, () => ({ resetAfterFailure }), [resetAfterFailure]);

    const mountWidget = useCallback(() => {
      if (isTurnstileDisabled()) {
        errorHandlers.onTokenReceived();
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
        callback: (token) => {
          errorHandlers.onTokenReceived();
          onToken(token);
        },
        "error-callback": () => {
          onToken(null);
          errorHandlers.onError();
        },
        "expired-callback": () => {
          onToken(null);
          errorHandlers.onExpired();
        },
      });
    }, [errorHandlers, onToken]);

    useEffect(() => {
      if (isTurnstileDisabled()) {
        errorHandlers.onTokenReceived();
        onToken("local-bypass");
        return;
      }
      if (scriptReady) {
        mountWidget();
      }
      return () => {
        errorHandlers.onRemount();
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [errorHandlers, scriptReady, mountWidget, onToken]);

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
  },
);