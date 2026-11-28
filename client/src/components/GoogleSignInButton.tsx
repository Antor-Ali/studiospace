
"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

type GoogleCredentialResponse = {
  credential: string;
};

type GoogleWindow = Window & {
  google?: {
    accounts: {
      id: {
        initialize: (options: {
          client_id: string;
          callback: (response: GoogleCredentialResponse) => void;
        }) => void;
        renderButton: (
          element: HTMLElement,
          options: {
            theme: string;
            size: string;
            text: string;
            shape: string;
            width: number;
          }
        ) => void;
      };
    };
  };
};

export default function GoogleSignInButton() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  // Derived during render (not in an effect) so no setState happens
  // synchronously inside the effect below.
  const configError = clientId ? "" : "Google Sign-In is not configured.";

  useEffect(() => {
    if (!scriptReady || !buttonRef.current || !clientId) return;

    const google = (window as GoogleWindow).google;

    // Without the Google SDK there is nothing to render; `configError`
    // already covers a missing client ID.
    if (!google) return;

    google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const apiUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

          const result = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/google`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              credential: response.credential,
            }),
          });

          const data = await result.json();

          if (!result.ok) {
            setError(data.message || "Google login failed.");
            return;
          }

          // Reload so AuthContext retrieves the new login session.
          window.location.assign("/");
        } catch {
          setError("Unable to connect to the server. Please try again.");
        }
      },
    });

    buttonRef.current.innerHTML = "";

    google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: 320,
    });
  }, [scriptReady, clientId]);

  return (
    <div className="mt-5">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />

      <div ref={buttonRef} className="flex justify-center" />

      {(error || configError) && (
        <p className="mt-3 text-center text-sm text-red-600">
          {error || configError}
        </p>
      )}
    </div>
  );
}
