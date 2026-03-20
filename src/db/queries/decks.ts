import { and, eq, inArray, desc } from "drizzle-orm";
import { db } from "../client";
import { cardsTable, decksTable } from "../schema";

export async function getDeckWithCards(userId: string, deckId: number) {
  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)));

  if (!deck) {
    return null;
  }

  const cards = await db
    .select()
    .from(cardsTable)
    .where(eq(cardsTable.deckId, deckId))
    .orderBy(desc(cardsTable.createdAt), desc(cardsTable.id));

  return { ...deck, cards };
}

export async function getExistingDecksByTitles(
  userId: string,
  deckTitles: readonly string[],
) {
  if (deckTitles.length === 0) {
    return [];
  }

  return db
    .select({ id: decksTable.id, title: decksTable.title })
    .from(decksTable)
    .where(and(eq(decksTable.userId, userId), inArray(decksTable.title, deckTitles)));
}

export async function deleteDecksByIds(userId: string, deckIds: number[]) {
  if (deckIds.length === 0) {
    return;
  }

  await db
    .delete(decksTable)
    .where(and(eq(decksTable.userId, userId), inArray(decksTable.id, deckIds)));
}

export async function createDeck(
  input: { userId: string; title: string; description: string | null },
) {
  const [insertedDeck] = await db
    .insert(decksTable)
    .values({
      userId: input.userId,
      title: input.title,
      description: input.description,
    })
    .returning({ id: decksTable.id });

  return insertedDeck;
}

export async function createDeckCards(
  deckId: number,
  cards: ReadonlyArray<{ front: string; back: string }>,
) {
  if (cards.length === 0) {
    return;
  }

  await db.insert(cardsTable).values(
    cards.map((card) => ({
      deckId,
      front: card.front,
      back: card.back,
    })),
  );
}

export async function createCard(deckId: number, front: string, back: string) {
  const [card] = await db
    .insert(cardsTable)
    .values({ deckId, front, back })
    .returning();

  return card;
}

export async function updateDeck(input: {
  userId: string;
  deckId: number;
  title: string;
  description: string | null;
}) {
  const [updatedDeck] = await db
    .update(decksTable)
    .set({
      title: input.title,
      description: input.description,
    })
    .where(and(eq(decksTable.id, input.deckId), eq(decksTable.userId, input.userId)))
    .returning();

  return updatedDeck ?? null;
}

export async function updateCard(input: {
  userId: string;
  deckId: number;
  cardId: number;
  front: string;
  back: string;
}) {
  const [updatedCard] = await db
    .update(cardsTable)
    .set({
      front: input.front,
      back: input.back,
      // Move edited cards to the top by refreshing the sort timestamp.
      createdAt: new Date(),
    })
    .where(
      and(
        eq(cardsTable.id, input.cardId),
        eq(cardsTable.deckId, input.deckId),
        inArray(
          cardsTable.deckId,
          db
            .select({ id: decksTable.id })
            .from(decksTable)
            .where(eq(decksTable.userId, input.userId)),
        ),
      ),
    )
    .returning();

  return updatedCard ?? null;
}

export async function deleteCard(input: {
  userId: string;
  deckId: number;
  cardId: number;
}) {
  const [deletedCard] = await db
    .delete(cardsTable)
    .where(
      and(
        eq(cardsTable.id, input.cardId),
        eq(cardsTable.deckId, input.deckId),
        inArray(
          cardsTable.deckId,
          db
            .select({ id: decksTable.id })
            .from(decksTable)
            .where(eq(decksTable.userId, input.userId)),
        ),
      ),
    )
    .returning();

  return deletedCard ?? null;
}

export async function deleteDeck(input: { userId: string; deckId: number }) {
  const [deletedDeck] = await db
    .delete(decksTable)
    .where(and(eq(decksTable.id, input.deckId), eq(decksTable.userId, input.userId)))
    .returning();

  return deletedDeck ?? null;
}

export async function getDecksByTitles(
  userId: string,
  deckTitles: readonly string[],
) {
  if (deckTitles.length === 0) {
    return [];
  }

  return db
    .select({
      id: decksTable.id,
      title: decksTable.title,
      description: decksTable.description,
    })
    .from(decksTable)
    .where(and(eq(decksTable.userId, userId), inArray(decksTable.title, deckTitles)));
}

export async function getDecksForUser(userId: string) {
  return db
    .select({
      id: decksTable.id,
      title: decksTable.title,
      description: decksTable.description,
      createdAt: decksTable.createdAt,
    })
    .from(decksTable)
    .where(eq(decksTable.userId, userId))
    .orderBy(desc(decksTable.createdAt), desc(decksTable.id));
}

export async function getDeckCountForUser(userId: string) {
  const decks = await db
    .select({ id: decksTable.id })
    .from(decksTable)
    .where(eq(decksTable.userId, userId));

  return decks.length;
}
