import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { getDeckWithCards } from "@/src/db/queries/decks";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { StudySession } from "./study-session";

export default async function StudyPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { userId } = await auth();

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

  return (
    <main className="min-h-[calc(100vh-56px)] bg-background px-4 py-8 sm:px-6">
      <section className="mx-auto w-full max-w-4xl space-y-6">
        <div className="flex items-center">
          <Link href={`/decks/${deck.id}`}>
            <Button variant="ghost" size="sm">
              &larr; Back to Deck
            </Button>
          </Link>
        </div>

        {deck.cards.length === 0 ? (
          <div className="rounded-lg border bg-muted/20 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              This deck has no cards yet. Add cards before starting a study session.
            </p>
            <Link href={`/decks/${deck.id}`} className="mt-4 inline-block">
              <Button variant="secondary">Go to Deck</Button>
            </Link>
          </div>
        ) : (
          <StudySession
            deckId={deck.id}
            deckTitle={deck.title}
            cards={deck.cards.map((card) => ({
              id: card.id,
              front: card.front,
              back: card.back,
            }))}
          />
        )}
      </section>
    </main>
  );
}
