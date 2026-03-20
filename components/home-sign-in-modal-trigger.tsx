"use client";

import { useEffect, useRef } from "react";
import { useClerk } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";

export function HomeSignInModalTrigger() {
  const { openSignIn } = useClerk();
  const searchParams = useSearchParams();
  const hasOpenedRef = useRef(false);

  useEffect(() => {
    const shouldOpenSignIn = searchParams.get("openSignIn") === "true";

    if (shouldOpenSignIn && !hasOpenedRef.current) {
      hasOpenedRef.current = true;
      openSignIn({
        forceRedirectUrl: "/dashboard",
        fallbackRedirectUrl: "/dashboard",
      });
    }
  }, [openSignIn, searchParams]);

  return null;
}
