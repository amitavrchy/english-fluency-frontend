import { PageHeader } from "@/components/page-header";

const cards = [
  { title: "Words learned", value: "—", hint: "Words you can recall after spaced review" },
  { title: "Due today", value: "—", hint: "Reviews waiting for you" },
  { title: "Speaking minutes", value: "—", hint: "Shadowing, drills and prompts" },
  { title: "Current streak", value: "—", hint: "Days in a row you met your goal" },
];

export default function ProgressPage() {
  return (
    <div>
      <PageHeader
        title="Progress"
        bn="অগ্রগতি"
        description="Your daily goals and streaks will appear here once sign-in is connected to the backend."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.title} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{card.title}</p>
            <p className="text-h1">{card.value}</p>
            <p className="text-xs text-muted-foreground">{card.hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
