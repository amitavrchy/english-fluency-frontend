"use client";

import { useQuery } from "@tanstack/react-query";
import { PhoneCall } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { LockedBadge } from "@/components/pro-gate";
import { useAuth } from "@/providers/auth-provider";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LevelFilter, byLevel, levelCounts, useLevel } from "@/features/level-filter";
import { listMissions, listRehearsals } from "@/lib/api/endpoints";
import { useLearner } from "@/lib/learner/store";

export default function RehearsePage() {
  const state = useLearner();
  const { openUpgradeModal } = useAuth();
  const [level] = useLevel();
  const rehearsals = useQuery({ queryKey: ["rehearsals"], queryFn: () => listRehearsals() });
  const leveled = (rehearsals.data ?? []).map((item) => ({ ...item, level: item.level ?? "B1" }));
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });

  const sorted = [...byLevel(leveled, level)].sort(
    (a, b) => Number(b.missionId === state.mission?.id) - Number(a.missionId === state.mission?.id),
  );

  return (
    <div>
      <PageHeader
        title="Rehearse"
        bn="রিহার্সাল"
        description="A practice call with a scripted interviewer, officer or client. They speak, you answer before the timer runs out. Nobody is listening and nothing is graded, so freeze as often as you need."
      />
      <LevelFilter counts={levelCounts(leveled)} />
      {rehearsals.isPending ? <LoadingBlock /> : null}
      {rehearsals.data && sorted.length === 0 ? <p className="text-ink-soft">No practice calls at this level yet. Try a level next to it.</p> : null}
      {rehearsals.error ? <ErrorBlock error={rehearsals.error} /> : null}
      <ul className="divide-y divide-mist border-y border-mist">
        {sorted.map((rehearsal) => {
          const count = state.rehearsals[rehearsal.id] ?? 0;
          const forMission = rehearsal.missionId === state.mission?.id;
          const missionTitle = missions.data?.find((mission) => mission.id === rehearsal.missionId)?.title;
          return (
            <li key={rehearsal.id}>
              <Link href={rehearsal.locked ? "/pricing" : `/rehearse/${rehearsal.id}`} onClick={(e) => { if (rehearsal.locked) { e.preventDefault(); openUpgradeModal(rehearsal.title); } }} className="-mx-3 flex items-center gap-4 rounded-control px-3 py-4 hover:bg-mist/40">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <PhoneCall className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-h3">
                    {rehearsal.partner?.name ?? rehearsal.title}
                    <span className="font-normal text-ink-soft">{rehearsal.partner?.role ? `, ${rehearsal.partner.role}` : ""}</span>
                  </span>
                  <span className="block text-ink-soft">
                    {rehearsal.level}, {rehearsal.title} ({rehearsal.bnTitle}), about {rehearsal.minutes} min
                  </span>
                  {forMission ? (
                    <span className="mt-1 inline-block rounded-full bg-marigold-wash px-2.5 py-0.5 text-sm font-semibold">
                      For your {missionTitle?.toLowerCase()}
                    </span>
                  ) : null}
                </span>
                {rehearsal.locked ? <LockedBadge /> : <span className="shrink-0 text-sm text-ink-soft">{count === 0 ? "Not tried" : `Done ${count}×`}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
