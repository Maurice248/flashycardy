import { PricingTable } from "@clerk/nextjs";

export default function PricingPage() {
  return (
    <main className="min-h-[calc(100vh-56px)] bg-background px-4 py-12 sm:px-6">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Choose your plan
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Compare plans and unlock more flashcard features.
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-4 sm:p-6">
          <PricingTable />
        </div>
      </section>
    </main>
  );
}
