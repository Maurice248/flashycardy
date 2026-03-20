"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { generateAiCardsAction } from "./actions";

type GenerateAiCardsButtonProps = {
  deckId: number;
  canGenerateWithAi: boolean;
  hasRequiredDeckDetails: boolean;
};

export function GenerateAiCardsButton({
  deckId,
  canGenerateWithAi,
  hasRequiredDeckDetails,
}: GenerateAiCardsButtonProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleClick() {
    if (!canGenerateWithAi) {
      router.push("/pricing");
      return;
    }

    if (!hasRequiredDeckDetails) {
      toast.error("Add a deck description first to generate cards with AI.");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateAiCardsAction({ deckId });
      toast.success(`Generated ${result.createdCards} cards with AI.`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to generate cards. Please try again.";
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  }

  const buttonContent = (
    <>
      <Sparkles className="mr-1.5 h-4 w-4" />
      {isGenerating ? "Generating..." : "Generate cards with AI"}
    </>
  );

  if (canGenerateWithAi && hasRequiredDeckDetails) {
    return (
      <Button
        variant="default"
        size="sm"
        onClick={handleClick}
        disabled={isGenerating}
        className="whitespace-nowrap"
      >
        {buttonContent}
      </Button>
    );
  }

  const tooltipMessage = canGenerateWithAi
    ? "Add a deck description first to enable AI card generation."
    : "AI card generation is a paid feature. Click to view pricing.";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="default"
            size="sm"
            onClick={handleClick}
            className="whitespace-nowrap"
          />
        }
      >
        {buttonContent}
      </TooltipTrigger>
      <TooltipContent>{tooltipMessage}</TooltipContent>
    </Tooltip>
  );
}
