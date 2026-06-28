import { FluidSurface } from "../components/ui/FluidSurface";

import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { useEffect, useState } from "react";
import { trackEvent } from "../lib/analytics";
import {
  getCurrentUser,
  signIn as puterSignIn,
  signOut as puterSignOut,
} from "../lib/puter.action";
import { ToastProvider, useToast } from "../components/ui/Toast";
import { PUTER_WORKER_URL } from "../lib/constants";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta property="og:title" content="Roomify - AI-Powered Architectural Visualization" /><meta property="og:description" content="Transform floor plans into photorealistic 3D renders instantly with Roomify's advanced AI design environment." /><meta property="og:image" content="https://roomify.app/og-image.jpg" /><meta property="og:type" content="website" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="Roomify - AI-Powered Architectural Visualization" /><meta name="twitter:description" content="Transform floor plans into photorealistic 3D renders instantly." /><Meta /><Links />
      </head>
      <body suppressHydrationWarning={true}>
        <ToastProvider>
          {children}
        </ToastProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const DEFAULT_AUTH_STATE: AuthState = {
  isSignedIn: false,
  userName: null,
  userId: null,
}

function GlobalChecks() {
  const { addToast } = useToast();

  useEffect(() => {
    if (!PUTER_WORKER_URL) {
      addToast(
        "Missing VITE_PUTER_WORKER_URL. History and saving will not work.",
        "warning"
      );
    }
  }, [addToast]);

  return null;
}

export default function App() {
  const [authState, setAuthState] = useState<AuthState>(DEFAULT_AUTH_STATE);
  const { addToast } = useToast();

  const refreshAuth = async () => {
    try {
      const user = await getCurrentUser();

      setAuthState({
        isSignedIn: !!user,
        userName: user?.username || null,
        userId: user?.uuid || null,
      });

      return !!user;
    } catch {
      setAuthState(DEFAULT_AUTH_STATE);
      return false;
    }
  }

  useEffect(() => {
    refreshAuth();
  }, []);

  const signIn = async () => {
    try {
      await puterSignIn();
      const signedIn = await refreshAuth();
      if (!signedIn) {
        addToast(
          "Login was not completed. If the popup did not open, please check if your Ad-blocker or Brave Shields is blocking puter.com.",
          "warning"
        );
      }
      return signedIn;
    } catch (error) {
      console.error("Puter login error:", error);
      addToast(
        "Puter Authentication failed. Please ensure third-party cookies are enabled and ad-blockers are disabled for this site.",
        "error"
      );
      return false;
    }
  }

  const signOut = async () => {
    try {
      puterSignOut();
    } catch (e) {
      console.error(e);
    }
    return await refreshAuth();
  }


  return (
    <main className="min-h-screen bg-background text-foreground relative z-10 selection:bg-primary/30">
      <FluidSurface />
      <GlobalChecks />
      <Outlet
        context={{ ...authState, refreshAuth, signIn, signOut }}
      />
    </main>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  // Log error to analytics
  useEffect(() => {
    if (error) {
      trackEvent('app_crashed', {
        message: message,
        details: details,
        stack: stack?.slice(0, 500) // Truncate stack
      });
    }
  }, [error, message, details, stack]);

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
