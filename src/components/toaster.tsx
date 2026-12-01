"use client";
import { Toaster } from "sonner";

/**
 * Save confirmations (Sonner). The floating pill uses inverse colours and a tick.
 * Toasts are announced politely to screen readers and never take focus.
 */
export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      offset={{ top: 14 }}
      mobileOffset={{ top: "max(14px, env(safe-area-inset-top))", left: 0, right: 0 }}
      duration={3000}
      visibleToasts={3}
      containerAriaLabel="Confirmations"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "inset-x-0 mx-auto flex w-fit! max-w-full items-center gap-2.5 rounded-pill bg-ink py-2.5 pl-3 pr-4 text-[0.9375rem] font-semibold text-ground shadow-float max-[600px]:max-w-[calc(100%-2rem)]",
          icon: "flex size-6 shrink-0 items-center justify-center rounded-pill bg-ground/20 text-ground",
          title: "leading-5",
        },
      }}
    />
  );
}
