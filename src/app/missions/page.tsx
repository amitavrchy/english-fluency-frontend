import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { MissionPicker } from "@/features/mission-picker";

export const metadata: Metadata = { title: "Missions" };

export default function MissionsPage() {
  return (
    <div>
      <PageHeader
        title="Missions"
        bn="মিশন"
        description="Choose the event you're preparing for and its date. Your daily plan is spread over the days you have left."
      />
      <MissionPicker />
    </div>
  );
}
