"use client";

import { Show, UserButton, useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function AuthButtons() {
  const { openSignIn, openSignUp } = useClerk();

  return (
    <>
      <Show when="signed-out">
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            className="h-8 rounded-md border border-white/30 bg-white px-4 text-xs font-semibold text-[#111827] shadow-sm hover:bg-[#f3f4f6]"
            onClick={() =>
              openSignIn({
                forceRedirectUrl: "/dashboard",
                fallbackRedirectUrl: "/dashboard",
              })
            }
          >
            Sign In
          </Button>
          <Button
            variant="default"
            size="sm"
            className="h-8 rounded-md border border-white/10 bg-[#1f2937] px-4 text-xs font-semibold text-[#f9fafb] hover:bg-[#111827]"
            onClick={() =>
              openSignUp({
                forceRedirectUrl: "/dashboard",
                fallbackRedirectUrl: "/dashboard",
              })
            }
          >
            Sign Up
          </Button>
        </div>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  );
}
