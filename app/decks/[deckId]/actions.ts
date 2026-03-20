"use server";

import { createOpenAI } from "@ai-sdk/openai";
import { auth } from "@clerk/nextjs/server";
import { Output, generateText } from "ai";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createCard,
  createDeckCards,
  deleteCard,
  deleteDeck,
  getDeckWithCards,
  updateCard,
  updateDeck,
} from "@/src/db/queries/decks";

const addCardSchema = z.object({
  deckId: z.number(),
  front: z.string().min(1, "Front is required"),
  back: z.string().min(1, "Back is required"),
});

type AddCardInput = z.infer<typeof addCardSchema>;

const updateDeckSchema = z.object({
  deckId: z.number(),
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(5000, "Description is too long").nullable(),
});

type UpdateDeckInput = z.infer<typeof updateDeckSchema>;

const editCardSchema = z.object({
  deckId: z.number(),
  cardId: z.number(),
  front: z.string().min(1, "Front is required"),
  back: z.string().min(1, "Back is required"),
});

type EditCardInput = z.infer<typeof editCardSchema>;

const deleteCardSchema = z.object({
  deckId: z.number(),
  cardId: z.number(),
});

type DeleteCardInput = z.infer<typeof deleteCardSchema>;

const deleteDeckSchema = z.object({
  deckId: z.number(),
});

type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;

const generateAiCardsSchema = z.object({
  deckId: z.number(),
});

type GenerateAiCardsInput = z.infer<typeof generateAiCardsSchema>;

function stripCardLabel(value: string) {
  return value.replace(/^\s*(front|back)\s*:\s*/i, "").trim();
}

export async function addCardAction(input: AddCardInput) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = addCardSchema.parse(input);

  const deck = await getDeckWithCards(userId, validated.deckId);
  if (!deck) {
    throw new Error("Deck not found");
  }

  const card = await createCard(validated.deckId, validated.front, validated.back);

  revalidatePath(`/decks/${validated.deckId}`);

  return card;
}

export async function updateDeckAction(input: UpdateDeckInput) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = updateDeckSchema.parse(input);
  const deck = await getDeckWithCards(userId, validated.deckId);

  if (!deck) {
    throw new Error("Deck not found");
  }

  const updatedDeck = await updateDeck({
    userId,
    deckId: validated.deckId,
    title: validated.title,
    description: validated.description,
  });

  if (!updatedDeck) {
    throw new Error("Failed to update deck");
  }

  revalidatePath(`/decks/${validated.deckId}`);

  return updatedDeck;
}

export async function editCardAction(input: EditCardInput) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = editCardSchema.parse(input);
  const deck = await getDeckWithCards(userId, validated.deckId);

  if (!deck) {
    throw new Error("Deck not found");
  }

  const updatedCard = await updateCard({
    userId,
    deckId: validated.deckId,
    cardId: validated.cardId,
    front: validated.front,
    back: validated.back,
  });

  if (!updatedCard) {
    throw new Error("Card not found");
  }

  revalidatePath(`/decks/${validated.deckId}`);

  return updatedCard;
}

export async function deleteCardAction(input: DeleteCardInput) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = deleteCardSchema.parse(input);
  const deck = await getDeckWithCards(userId, validated.deckId);

  if (!deck) {
    throw new Error("Deck not found");
  }

  const deletedCard = await deleteCard({
    userId,
    deckId: validated.deckId,
    cardId: validated.cardId,
  });

  if (!deletedCard) {
    throw new Error("Card not found");
  }

  revalidatePath(`/decks/${validated.deckId}`);

  return deletedCard;
}

export async function deleteDeckAction(input: DeleteDeckInput) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = deleteDeckSchema.parse(input);
  const deck = await getDeckWithCards(userId, validated.deckId);

  if (!deck) {
    throw new Error("Deck not found");
  }

  const deletedDeck = await deleteDeck({
    userId,
    deckId: validated.deckId,
  });

  if (!deletedDeck) {
    throw new Error("Failed to delete deck");
  }

  revalidatePath("/dashboard");
  revalidatePath(`/decks/${validated.deckId}`);

  return deletedDeck;
}

export async function generateAiCardsAction(input: GenerateAiCardsInput) {
  const { userId, has } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = generateAiCardsSchema.parse(input);
  const deck = await getDeckWithCards(userId, validated.deckId);

  if (!deck) {
    throw new Error("Deck not found");
  }

  const canGenerateWithAi = Boolean(
    has?.({ plan: "pro" }) || has?.({ feature: "ai_flashcard_generation" }),
  );

  if (!canGenerateWithAi) {
    throw new Error("AI flashcard generation is available on the Pro plan.");
  }

  const hasDeckTitle = deck.title.trim().length > 0;
  const hasDeckDescription = (deck.description?.trim().length ?? 0) > 0;

  if (!hasDeckTitle || !hasDeckDescription) {
    throw new Error(
      "Please add both a deck title and description before generating cards with AI.",
    );
  }

  const openRouterApiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!openRouterApiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  const openrouter = createOpenAI({
    apiKey: openRouterApiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });

  const cardCount = 20;
  const { output } = await generateText({
    model: openrouter("openai/gpt-4o"),
    output: Output.object({
      schema: z.object({
        cards: z
          .array(
            z.object({
              front: z.string().min(1).max(500),
              back: z.string().min(1).max(1000),
            }),
          )
          .length(cardCount),
      }),
    }),
    prompt: `Generate exactly ${cardCount} study flashcards for this deck.

Deck title: ${deck.title}
Deck description: ${deck.description}

Rules:
- Return only raw text for each side. Do not include labels like "Front:" or "Back:".
- Keep cards concise and avoid repeating points.
- If the deck is for language learning (for example vocabulary, grammar, or conversation practice), format cards as:
  - front: one word or one sentence in the source language
  - back: direct translation in the target language
  - avoid explanations unless strictly needed for clarity
- If the deck is not about language learning, format cards as:
  - front: a clear question, prompt, or cue
  - back: the direct answer/explanation
  - do not place the answer on the front
  - prefer concise Q&A style (for example: front "What was the Bangsamoro Organic Law?", back "A 2018 law granting greater autonomy to the Bangsamoro region.").`,
  });

  const generatedCards = output.cards.map((card) => ({
    front: stripCardLabel(card.front),
    back: stripCardLabel(card.back),
  }));

  await createDeckCards(validated.deckId, generatedCards);

  revalidatePath(`/decks/${validated.deckId}`);

  return { createdCards: generatedCards.length };
}
