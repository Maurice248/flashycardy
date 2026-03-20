"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CircleCheckIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteDeckAction } from "./actions";

type DeleteDeckDialogProps = {
  deckId: number;
  deckTitle: string;
  cardCount: number;
};

export function DeleteDeckDialog({
  deckId,
  deckTitle,
  cardCount,
}: DeleteDeckDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleDelete() {
    setIsSubmitting(true);
    try {
      await deleteDeckAction({ deckId });
      setOpen(false);
      toast.success("Deck deleted successfully.", {
        icon: <CircleCheckIcon className="size-4 text-red-500" />,
      });
      router.push("/dashboard");
    } catch {
      toast.error("Failed to delete deck. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="destructive" size="sm" className="shrink-0" />}
      >
        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
        Delete Deck
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Deck</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this deck? This will permanently remove
            the deck and all of its cards.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-md border border-border bg-muted/40 px-3 py-2">
          <p className="text-xs font-medium text-muted-foreground">Deck</p>
          <p className="mt-1 text-sm text-foreground">{deckTitle}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {cardCount} {cardCount === 1 ? "card" : "cards"} will be deleted.
          </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
            {isSubmitting ? "Deleting..." : "Delete Deck"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
