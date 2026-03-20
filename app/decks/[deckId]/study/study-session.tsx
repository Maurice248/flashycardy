"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Shuffle,
  RotateCcw,
  RefreshCw,
  XCircle,
  CheckCircle2,
} from "lucide-react";

type StudyCard = {
  id: number;
  front: string;
  back: string;
};

type StudySessionProps = {
  deckId: number;
  deckTitle: string;
  cards: StudyCard[];
};

type CardResult = "correct" | "incorrect";

export function StudySession({ deckId, deckTitle, cards }: StudySessionProps) {
  const [orderedCards, setOrderedCards] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardResults, setCardResults] = useState<Record<number, CardResult>>({});

  const currentCard = orderedCards[currentIndex];
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex < orderedCards.length - 1;

  const progressValue = useMemo(
    () =>
      orderedCards.length === 0
        ? 0
        : ((currentIndex + 1) / orderedCards.length) * 100,
    [orderedCards.length, currentIndex],
  );
  const correctCount = useMemo(
    () => Object.values(cardResults).filter((result) => result === "correct").length,
    [cardResults],
  );
  const incorrectCount = useMemo(
    () =>
      Object.values(cardResults).filter((result) => result === "incorrect").length,
    [cardResults],
  );
  const isSessionComplete = useMemo(
    () => orderedCards.length > 0 && Object.keys(cardResults).length === orderedCards.length,
    [cardResults, orderedCards.length],
  );
  const accuracy = useMemo(() => {
    const answeredCount = correctCount + incorrectCount;
    if (answeredCount === 0) {
      return 0;
    }

    return Math.round((correctCount / answeredCount) * 100);
  }, [correctCount, incorrectCount]);

  const goBack = useCallback(() => {
    if (!canGoBack) {
      return;
    }

    const previousCard = orderedCards[currentIndex - 1];
    setCardResults((results) => {
      if (!(previousCard.id in results)) {
        return results;
      }

      const nextResults = { ...results };
      delete nextResults[previousCard.id];
      return nextResults;
    });

    setCurrentIndex((index) => index - 1);
    setIsFlipped(false);
  }, [canGoBack, currentIndex, orderedCards]);

  const goForward = useCallback(() => {
    if (!canGoForward) {
      return;
    }

    setCurrentIndex((index) => index + 1);
    setIsFlipped(false);
  }, [canGoForward]);

  const shuffleCards = () => {
    const shuffledCards = [...orderedCards];

    for (let i = shuffledCards.length - 1; i > 0; i -= 1) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      const temp = shuffledCards[i];
      shuffledCards[i] = shuffledCards[randomIndex];
      shuffledCards[randomIndex] = temp;
    }

    setOrderedCards(shuffledCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setCardResults({});
  };

  const resetOrder = () => {
    setOrderedCards(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setCardResults({});
  };

  const markCard = (isCorrect: boolean) => {
    if (!isFlipped) {
      return;
    }

    setCardResults((results) => ({
      ...results,
      [currentCard.id]: isCorrect ? "correct" : "incorrect",
    }));

    goForward();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isSessionComplete) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (isTypingTarget) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goBack();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goForward();
      }

      if (event.key === " ") {
        event.preventDefault();
        setIsFlipped((value) => !value);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goBack, goForward, isSessionComplete]);

  if (isSessionComplete) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="space-y-6 pt-2">
          <div className="space-y-1 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Study Session Complete!
            </h2>
            <p className="text-sm text-muted-foreground">
              Great job studying {deckTitle}.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-semibold text-green-500">{correctCount}</p>
              <p className="text-xs text-muted-foreground">Correct</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-red-400">{incorrectCount}</p>
              <p className="text-xs text-muted-foreground">Incorrect</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">Accuracy</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={resetOrder}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Study Again
            </Button>
            <Link href={`/decks/${deckId}`}>
              <Button type="button" variant="outline" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Deck
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <CardTitle className="text-3xl font-semibold tracking-tight">
          {deckTitle}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={shuffleCards}
            aria-label="Shuffle cards"
          >
            <Shuffle className="mr-2 h-4 w-4" />
            Shuffle
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={resetOrder}
            aria-label="Reset card order"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Card {currentIndex + 1} of {orderedCards.length}
          </p>
          <p className="text-sm text-muted-foreground">
            {correctCount} correct, {incorrectCount} incorrect
          </p>
        </div>
        <Progress value={progressValue} />
      </div>

      <Card className="gap-0 py-0">
        <CardContent className="p-0">
          <Button
            type="button"
            className="h-auto min-h-[360px] w-full flex-col whitespace-normal rounded-lg border bg-muted/40 p-8 text-center transition-colors hover:bg-muted/60"
            onClick={() => setIsFlipped((value) => !value)}
            aria-label={isFlipped ? "Show front of card" : "Show back of card"}
          >
            <p className="text-[14px] uppercase tracking-wide text-muted-foreground">
              {isFlipped ? "Back" : "Front"}
            </p>
            <p className="mt-5 whitespace-pre-wrap text-[32px] text-foreground">
              {isFlipped ? currentCard.back : currentCard.front}
            </p>
            <p className="mt-7 text-sm text-muted-foreground">
              Click card or press Space to flip
            </p>
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="secondary"
          onClick={goBack}
          disabled={!canGoBack}
          aria-label="Previous card"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          onClick={() => setIsFlipped((value) => !value)}
          aria-label="Flip card"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Flip Card
        </Button>
        <Button onClick={goForward} disabled={!canGoForward} aria-label="Next card">
          Next
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {isFlipped && (
        <div className="grid grid-cols-2 gap-2">
          <Button
            className="bg-red-500 text-white hover:bg-red-600"
            onClick={() => markCard(false)}
            aria-label="Mark as incorrect"
          >
            <XCircle className="mr-2 h-4 w-4" />
            Incorrect
          </Button>
          <Button
            className="bg-green-600 text-white hover:bg-green-700"
            onClick={() => markCard(true)}
            aria-label="Mark as correct"
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Correct
          </Button>
        </div>
      )}
    </div>
  );
}
