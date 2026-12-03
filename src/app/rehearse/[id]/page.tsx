"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { getRehearsal } from "@/lib/api/endpoints";
import { CallScreen } from "./call-screen";

export default function RehearsalPage() {
  const { id } = useParams<{ id: string }>();
  const rehearsal = useQuery({ queryKey: ["rehearsal", id], queryFn: () => getRehearsal(id) });

  return (
    <div>
      <Link href="/rehearse" className="mb-5 inline-flex items-center gap-2 font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        All rehearsals
      </Link>
      {rehearsal.isPending ? <LoadingBlock /> : null}
      {rehearsal.error ? <ErrorBlock error={rehearsal.error} /> : null}
      {rehearsal.data === null ? (
        <EmptyBlock action={<Link href="/rehearse" className="btn btn-ink">See all rehearsals</Link>}>
          This rehearsal isn’t available any more.
        </EmptyBlock>
      ) : null}
      {rehearsal.data ? <CallScreen key={rehearsal.data.id} rehearsal={rehearsal.data} /> : null}
    </div>
  );
}
