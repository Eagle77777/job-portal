import type { Metadata } from "next";
import { TrackForm } from "./track-form";

export const metadata: Metadata = { title: "Track an application" };

type SP = Record<string, string | string[] | undefined>;

export default async function TrackPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const email = typeof sp.email === "string" ? sp.email : "";
  const reference = typeof sp.reference === "string" ? sp.reference : "";
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-extrabold">Track an application</h1>
      <p className="mt-3 text-lg text-ink-soft">
        Enter the email you applied with and the reference number shown after you applied. You’ll
        see the status of every application made with that email.
      </p>
      <TrackForm email={email} reference={reference} />
    </div>
  );
}
