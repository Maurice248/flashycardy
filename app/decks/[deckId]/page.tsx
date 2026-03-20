import { auth } from "@clerk/nextjs/server";
import { Show } from "@clerk/nextjs";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDeckWithCards } from "@/src/db/queries/decks";
import { Play, Plus } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AddCardDialog } from "./add-card-dialog";
import { DeleteCardDialog } from "./delete-card-dialog";
import { DeleteDeckDialog } from "./delete-deck-dialog";
import { EditCardDialog } from "./edit-card-dialog";
import { EditDeckDialog } from "./edit-deck-dialog";
import { GenerateAiCardsButton } from "./generate-ai-cards-button";

export default async function DeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { userId, has } = await auth();

  if (!userId) {
    redirect("/?openSignIn=true");
  }

  const { deckId } = await params;
  const deckIdNum = Number(deckId);

  if (Number.isNaN(deckIdNum)) {
    notFound();
  }

  const deck = await getDeckWithCards(userId, deckIdNum);

  if (!deck) {
    notFound();
  }

  const canGenerateWithAi = Boolean(
    has?.({ plan: "pro" }) || has?.({ feature: "ai_flashcard_generation" }),
  );
  const hasRequiredDeckDetails =
    deck.title.trim().length > 0 && (deck.description?.trim().length ?? 0) > 0;

  return (
    <main className="min-h-[calc(100vh-56px)] bg-background px-4 py-8 sm:px-6">
      <section className="mx-auto w-full max-w-5xl space-y-8">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            &larr; Back
          </Button>
        </Link>

        {/* Deck Header */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {deck.title}
              </h1>
              {deck.description && (
                <p className="text-sm text-muted-foreground">
                  {deck.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
                </span>
                <span className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Created {deck.createdAt.toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <EditDeckDialog
                deckId={deck.id}
                initialTitle={deck.title}
                initialDescription={deck.description}
              />
              <DeleteDeckDialog
                deckId={deck.id}
                deckTitle={deck.title}
                cardCount={deck.cards.length}
              />
            </div>
          </CardHeader>
          <CardContent className="border-t pt-5">
            <Link href={`/decks/${deck.id}/study`}>
              <Button variant="outline" className="w-full" size="lg">
                <Play className="mr-2 h-4 w-4" />
                Start Study Session
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Cards
            </h2>
            <div className="flex items-center gap-2">
              <Show
                when={{ feature: "ai_flashcard_generation" }}
                fallback={
                  <GenerateAiCardsButton
                    deckId={deck.id}
                    canGenerateWithAi={false}
                    hasRequiredDeckDetails={hasRequiredDeckDetails}
                  />
                }
              >
                <GenerateAiCardsButton
                  deckId={deck.id}
                  canGenerateWithAi={canGenerateWithAi}
                  hasRequiredDeckDetails={hasRequiredDeckDetails}
                />
              </Show>
              {deck.cards.length > 0 && (
                <AddCardDialog
                  deckId={deck.id}
                  buttonVariant="secondary"
                  buttonSize="sm"
                />
              )}
            </div>
          </div>

          {deck.cards.length === 0 ? (
            <Card className="border border-border/70 bg-card/40">
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <Plus className="h-7 w-7 text-muted-foreground" />
                <p className="text-base font-semibold text-foreground">No cards yet</p>
                <p className="text-sm text-muted-foreground">
                  Add your first flashcard to start studying
                </p>
                <AddCardDialog
                  deckId={deck.id}
                  buttonLabel="Add Your First Card"
                  buttonVariant="secondary"
                  buttonSize="sm"
                  buttonClassName="mt-2"
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {deck.cards.map((card) => (
                <Card key={card.id}>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-foreground">Front</p>
                      <div className="rounded-md border border-white/10 bg-muted/40 px-3 py-2">
                        <p className="text-sm text-muted-foreground">{card.front}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-foreground">Back</p>
                      <div className="rounded-md border border-white/10 bg-muted/40 px-3 py-2">
                        <p className="text-sm text-muted-foreground">{card.back}</p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <EditCardDialog
                        deckId={deck.id}
                        cardId={card.id}
                        initialFront={card.front}
                        initialBack={card.back}
                      />
                      <DeleteCardDialog
                        deckId={deck.id}
                        cardId={card.id}
                        cardFront={card.front}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
