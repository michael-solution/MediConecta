"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import type { DailyCall } from "@daily-co/daily-js";
import { ArrowLeft } from "lucide-react";

type CallState = "loading" | "error" | "ready";

export function VideoCall({ appointmentId, viewerRole }: { appointmentId: string; viewerRole: "PATIENT" | "DOCTOR" }) {
  const t = useTranslations("call");
  const containerRef = useRef<HTMLDivElement>(null);
  const callFrameRef = useRef<DailyCall | null>(null);
  const [state, setState] = useState<CallState>("loading");
  const [errorKey, setErrorKey] = useState<string>("notReady");

  useEffect(() => {
    // React (dev-mode StrictMode) mounts, cleans up, and re-mounts this effect once on first
    // render. `frame` is a per-invocation local (not the shared ref) so each invocation can tell
    // whether *it* created a frame and destroy exactly that one — reading only the ref at
    // cleanup time misses frames created by a still-in-flight async chain, which get silently
    // orphaned in the DOM behind the real one and swallow every click/dropdown interaction.
    let cancelled = false;
    let frame: DailyCall | null = null;

    async function join() {
      const res = await fetch("/api/video/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (cancelled) return;
        setErrorKey(body.error === "video_not_configured" ? "notConfigured" : "notReady");
        setState("error");
        return;
      }

      const { token, roomUrl } = await res.json();
      if (cancelled || !containerRef.current) return;

      const DailyIframeModule = (await import("@daily-co/daily-js")).default;
      if (cancelled || !containerRef.current) return;

      frame = DailyIframeModule.createFrame(containerRef.current, {
        iframeStyle: { width: "100%", height: "100%", border: "0" },
        showLeaveButton: true,
      });
      callFrameRef.current = frame;

      // The iframe shows Daily's own pre-call lobby (camera preview, device pickers, its own
      // Join button) as soon as it mounts — `frame.join()` only resolves once the user has
      // actually joined. Clearing our loading overlay here (rather than after `join()` resolves)
      // is what actually matters: left up, that overlay is a full-screen absolutely-positioned
      // div sitting on top of the iframe, silently swallowing every click/dropdown interaction
      // on Daily's lobby UI, including its own Join button.
      if (!cancelled) setState("ready");

      await frame.join({ url: roomUrl, token });
    }

    join().catch((err) => {
      if (cancelled) return;
      console.error("Failed to join video call", err);
      setErrorKey("joinFailed");
      setState("error");
    });

    return () => {
      cancelled = true;
      if (frame) {
        frame.destroy();
        if (callFrameRef.current === frame) callFrameRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointmentId]);

  const backHref =
    viewerRole === "PATIENT" ? `/patient/appointments/${appointmentId}` : `/doctor/appointments/${appointmentId}`;

  if (state === "error") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <Alert variant="error">{t(errorKey as never)}</Alert>
        <Link href={backHref} className="mt-6">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            {t("backToAppointment")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 top-16 flex flex-col bg-brand-950">
      {state === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <FullPageSpinner />
        </div>
      )}
      <div ref={containerRef} className="flex-1" />
    </div>
  );
}
