import { auth } from "@clerk/nextjs/server";
import { Show } from "@clerk/nextjs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Crown } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreateDeckDialog } from "./create-deck-dialog";
import { getDecksForUser } from "@/src/db/queries/decks";

export default async function DashboardPage() {
  const { userId, has } = await auth();

  if (!userId) {
    redirect("/?openSignIn=true");
  }

  const decks = await getDecksForUser(userId);
  const hasUnlimitedDecks = has({ feature: "unlimited_decks" });
  const canCreateDeck = hasUnlimitedDecks || decks.length < 3;
  const deckUsageLabel = hasUnlimitedDecks
    ? "Pro Plan - Unlimited decks"
    : `${decks.length}/3 decks`;

  return (
    <main className="min-h-[calc(100vh-56px)] bg-background px-4 py-8 sm:px-6">
      <section className="mx-auto w-full max-w-5xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Manage your flashcard decks and study progress
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs text-muted-foreground">
            {hasUnlimitedDecks ? <Crown className="h-3 w-3" /> : null}
            {deckUsageLabel}
          </span>
        </div>

        <Show when={{ feature: "3_deck_limit" }} fallback={null}>
          <div className="mt-6 rounded-lg border border-border bg-muted/25 px-4 py-3">
            <div className="flex gap-3">
              <Crown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm text-foreground">
                  You&apos;re using {decks.length} of 3 free decks.
                </p>
                <p className="text-sm text-muted-foreground">
                  <Link href="/pricing" className="underline underline-offset-4">
                    Upgrade to Pro
                  </Link>{" "}
                  for unlimited decks and AI flashcard generation.
                </p>
              </div>
            </div>
          </div>
        </Show>

        {decks.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-12 text-center">
            <p className="text-sm text-muted-foreground">
              You don&apos;t have any decks yet.
            </p>
            <p className="text-xs text-muted-foreground">
              Create your first deck to start studying.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {decks.map((deck) => (
              <Link key={deck.id} href={`/decks/${deck.id}`}>
                <Card className="h-full border-border bg-card transition-colors hover:bg-muted/40">
                  <CardHeader className="space-y-2 pb-4">
                    <CardTitle className="line-clamp-2 text-lg">{deck.title}</CardTitle>
                    <CardDescription>
                      {deck.description || "No description"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto border-t pt-4">
                    <p className="text-xs text-muted-foreground">
                      Last updated: {deck.createdAt.toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-2">
          <CreateDeckDialog disabled={!canCreateDeck} />
        </div>
      </section>
    </main>
  );
}
