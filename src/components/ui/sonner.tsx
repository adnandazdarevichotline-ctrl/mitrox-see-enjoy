import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#0a1f35",
          color: "#FFF3C4",
          border: "1px solid rgba(255, 209, 71, 0.35)",
          fontFamily: "var(--font-body)",
        },
      }}
    />
  );
}
