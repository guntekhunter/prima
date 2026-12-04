"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function MobileInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const mobile = /Android|iPhone|iPad|iPod/i.test(ua);
    const ios = /iPhone|iPad|iPod/i.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        (navigator as { standalone?: boolean }).standalone === true);

    setIsMobile(mobile);
    setIsIOS(ios);
    setIsStandalone(standalone);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, []);

  // Only show on mobile, when not already installed, and not dismissed
  if (!isMobile || isStandalone || dismissed) return null;

  // On Android/Chrome, wait until browser fires beforeinstallprompt
  if (!isIOS && !deferredPrompt) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-xl bg-black p-4 text-white shadow-lg md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm">
          <p className="font-semibold">Install Prima Decoration</p>
          {isIOS ? (
            <p className="text-xs text-gray-300">
              Tap <strong>Share</strong> then <strong>Add to Home Screen</strong>
            </p>
          ) : (
            <p className="text-xs text-gray-300">
              Add this app to your home screen for quick access.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isIOS && (
            <button
              onClick={handleInstall}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black"
            >
              Install
            </button>
          )}
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss install prompt"
            className="px-2 py-1 text-xs text-gray-400"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
