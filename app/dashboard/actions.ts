"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createDeck, getDeckCountForUser } from "@/src/db/queries/decks";

const createDeckSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(255, "Title is too long"),
  description: z
    .string()
    .trim()
    .max(5000, "Description is too long")
    .nullable(),
});

type CreateDeckInput = z.infer<typeof createDeckSchema>;
const FREE_PLAN_DECK_LIMIT = 3;

export async function createDeckAction(input: CreateDeckInput) {
  const { userId, has } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = createDeckSchema.parse(input);
  const hasUnlimitedDecks = has({ feature: "unlimited_decks" });
  const hasDeckLimit = has({ feature: "3_deck_limit" });

  if (hasDeckLimit && !hasUnlimitedDecks) {
    const deckCount = await getDeckCountForUser(userId);

    if (deckCount >= FREE_PLAN_DECK_LIMIT) {
      throw new Error("Free plan users can only create up to 3 decks.");
    }
  }

  const insertedDeck = await createDeck({
    userId,
    title: validated.title,
    description: validated.description,
  });

  revalidatePath("/dashboard");

  return insertedDeck;
}
