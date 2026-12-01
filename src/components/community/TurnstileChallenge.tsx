import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "error-callback": () => void;
      "expired-callback": () => void;
      "timeout-callback": () => void;
    },
  ): string;
  remove(widget: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error("Turnstile indisponível."));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error("Turnstile indisponível."));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    scriptPromise = undefined;
    throw error;
  });
  return scriptPromise;
}

export function TurnstileChallenge({
  siteKey,
  onToken,
}: {
  siteKey: string | undefined;
  onToken: (token: string | null) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const target = container.current;
    if (!siteKey || !target) return;
    let disposed = false;
    let api: TurnstileApi | undefined;
    let id: string | undefined;
    void loadTurnstile()
      .then((widget) => {
        if (disposed) return;
        api = widget;
        id = widget.render(target, {
          sitekey: siteKey,
          callback: (token) => {
            if (disposed) return;
            onToken(token);
            setFailed(false);
          },
          "error-callback": () => {
            if (disposed) return;
            onToken(null);
            setFailed(true);
          },
          "expired-callback": () => {
            if (!disposed) onToken(null);
          },
          "timeout-callback": () => {
            if (!disposed) onToken(null);
          },
        });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      if (id !== undefined) api?.remove(id);
    };
  }, [retry, siteKey, onToken]);

  if (!siteKey)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        O acesso por e-mail aguarda a configuração da verificação de segurança.
      </p>
    );
  return (
    <div>
      <div ref={container} />
      {failed && (
        <p role="alert" className="text-sm text-muted-foreground">
          Não foi possível verificar o desafio.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              onToken(null);
              setFailed(false);
              setRetry((value) => value + 1);
            }}
          >
            Tentar novamente
          </button>
        </p>
      )}
    </div>
  );
}
