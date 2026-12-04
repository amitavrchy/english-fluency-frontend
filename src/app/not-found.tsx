import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-10">
      <h1 className="matra text-h1">This page doesn’t exist.</h1>
      <p className="mt-2 text-ink-soft">The link may be old or mistyped. Today’s plan is still waiting for you.</p>
      <Link href="/today" className="btn btn-ink mt-6">
        Go to today
      </Link>
    </div>
  );
}
