import "dotenv/config";
import {
  createDeck,
  createDeckCards,
  deleteDecksByIds,
  getDecksByTitles,
  getExistingDecksByTitles,
} from "./db/queries/decks";
const USER_ID = "user_3B7mXgkr3JPbysqCuHFEhIIUGNr";

const decksToSeed = [
  {
    title: "English to Spanish Basics",
    description:
      "Core everyday English words translated into Spanish for beginner learners.",
    cards: [
      { front: "house", back: "casa" },
      { front: "book", back: "libro" },
      { front: "water", back: "agua" },
      { front: "food", back: "comida" },
      { front: "friend", back: "amigo/amiga" },
      { front: "school", back: "escuela" },
      { front: "work", back: "trabajo" },
      { front: "city", back: "ciudad" },
      { front: "family", back: "familia" },
      { front: "morning", back: "manana" },
      { front: "night", back: "noche" },
      { front: "happy", back: "feliz" },
      { front: "small", back: "pequeno/pequena" },
      { front: "beautiful", back: "hermoso/hermosa" },
      { front: "to learn", back: "aprender" },
    ],
  },
  {
    title: "British History Q&A",
    description:
      "Key questions and answers covering major events and figures in British history.",
    cards: [
      {
        front: "When did the Norman Conquest take place?",
        back: "1066, when William the Conqueror defeated Harold at Hastings.",
      },
      {
        front: "What document was signed in 1215 to limit royal power?",
        back: "The Magna Carta.",
      },
      {
        front: "Which dynasty won the Wars of the Roses?",
        back: "The Tudors, with Henry VII's victory in 1485.",
      },
      {
        front: "Who was the monarch during the English Armada defeat in 1588?",
        back: "Queen Elizabeth I.",
      },
      {
        front: "What event in 1605 is remembered on Bonfire Night?",
        back: "The Gunpowder Plot led by Guy Fawkes and other conspirators.",
      },
      {
        front: "What conflict pitted Parliamentarians against Royalists in the 1640s?",
        back: "The English Civil War.",
      },
      {
        front: "Who became Lord Protector after the Civil War?",
        back: "Oliver Cromwell.",
      },
      {
        front: "What happened in the Glorious Revolution of 1688?",
        back: "James II was deposed and William III and Mary II took the throne.",
      },
      {
        front: "When was the Act of Union with Scotland passed?",
        back: "1707, creating the Kingdom of Great Britain.",
      },
      {
        front: "Which major global conflict did Britain fight from 1914 to 1918?",
        back: "World War I.",
      },
      {
        front: "Who was British Prime Minister for most of World War II?",
        back: "Winston Churchill.",
      },
      {
        front: "What system was created in 1948 to provide public healthcare?",
        back: "The National Health Service (NHS).",
      },
      {
        front: "What year did Britain join the European Economic Community?",
        back: "1973.",
      },
      {
        front: "Which 1998 agreement helped the Northern Ireland peace process?",
        back: "The Good Friday Agreement.",
      },
      {
        front: "In what year did the Brexit referendum take place?",
        back: "2016.",
      },
    ],
  },
] as const;

async function main() {
  const deckTitles = decksToSeed.map((deck) => deck.title);

  const existingDecks = await getExistingDecksByTitles(USER_ID, deckTitles);

  if (existingDecks.length > 0) {
    await deleteDecksByIds(
      USER_ID,
      existingDecks.map((deck) => deck.id),
    );
  }

  for (const deck of decksToSeed) {
    const insertedDeck = await createDeck({
      userId: USER_ID,
      title: deck.title,
      description: deck.description,
    });

    await createDeckCards(
      insertedDeck.id,
      deck.cards.map((card) => ({
        front: card.front,
        back: card.back,
      })),
    );
  }

  const finalDecks = await getDecksByTitles(USER_ID, deckTitles);

  console.log("Seeded decks for user:", USER_ID);
  console.log(finalDecks);
}

main().catch((error) => {
  console.error("Error running Drizzle script:", error);
  process.exit(1);
});
