"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { LockedBadge } from "@/components/pro-gate";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { useAuth } from "@/providers/auth-provider";
import { listMissions } from "@/lib/api/endpoints";
import type { MissionId } from "@/lib/api/types";
import { addDays, dayKey } from "@/lib/learner/logic";
import { learner, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

export function MissionPicker({ initial }: { initial?: MissionId }) {
  const router = useRouter();
  const { openUpgradeModal } = useAuth();
  const { mission: current } = useLearner();
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });
  const [picked, setPicked] = useState<MissionId | undefined>(initial ?? current?.id);
  const today = dayKey();
  const [date, setDate] = useState(current && current.date >= today ? current.date : addDays(today, 7));
  const dateId = useId();

  if (missions.isPending) return <LoadingBlock />;
  if (missions.error) return <ErrorBlock error={missions.error} />;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!picked) return;
        learner.setMission(picked, date < today ? today : date);
        router.push("/today");
      }}
    >
      <fieldset>
        <legend className="sr-only">What are you preparing for?</legend>
        <ul className="divide-y divide-mist border-y border-mist">
          {missions.data.map((mission) => {
            const selected = picked === mission.id;
            return (
              <li key={mission.id}>
                <label
                  className={cn(
                    "-mx-3 flex cursor-pointer items-start gap-4 rounded-control px-3 py-4 transition-colors",
                    selected ? "bg-marigold-wash" : "hover:bg-mist/40",
                  )}
                >
                  <input
                    type="radio"
                    name="mission"
                    value={mission.id}
                    checked={selected && !mission.locked}
                    onChange={() => { if (mission.locked) { openUpgradeModal(mission.title); } else { setPicked(mission.id); } }}
                    className="mt-2 size-5 accent-[var(--ink)]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-h2 leading-tight">{mission.bnTitle}</span>
                    <span className="block font-semibold">{mission.title}</span>
                    <span className="block text-ink-soft">{mission.forWhom}</span>
                  </span>
                  {mission.locked ? <LockedBadge /> : <span className="mt-1 shrink-0 text-sm text-ink-soft">{(mission.steps ?? []).length} steps</span>}
                </label>
                {selected ? (
                  <div className="flex flex-wrap items-end gap-3 pb-5 pl-9">
                    <label htmlFor={dateId} className="flex flex-col gap-1 text-sm font-semibold">
                      {mission.dateQuestion}
                      <input
                        id={dateId}
                        type="date"
                        required
                        min={today}
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className="min-h-11 rounded-control bg-sheet px-3 text-base font-normal shadow-[inset_0_0_0_1.5px_var(--mist)]"
                      />
                    </label>
                    <button type="submit" className="btn btn-ink">
                      Start preparing
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </fieldset>
    </form>
  );
}
