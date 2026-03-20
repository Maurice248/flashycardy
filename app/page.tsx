import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { HomeSignInModalTrigger } from "@/components/home-sign-in-modal-trigger";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-background px-4">
      <HomeSignInModalTrigger />
      <section className="flex flex-col items-center text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          FlashyCardy
        </h1>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">
          Your personal flash card platform
        </p>

        <div className="mt-8 flex items-center gap-3">
          <SignInButton
            mode="modal"
            forceRedirectUrl="/dashboard"
            fallbackRedirectUrl="/dashboard"
          >
            <Button variant="default" size="lg">
              Sign In
            </Button>
          </SignInButton>
          <SignUpButton
            mode="modal"
            forceRedirectUrl="/dashboard"
            fallbackRedirectUrl="/dashboard"
          >
            <Button variant="secondary" size="lg">
              Sign Up
            </Button>
          </SignUpButton>
        </div>
      </section>
    </main>
  );
}
