"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type State =
  | { status: "loading" }
  | { status: "confirm" }
  | { status: "revealed"; content: string }
  | { status: "burned" }
  | { status: "not_found" }
  | { status: "error"; message: string };

export default function SecretPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "confirm" });

  // Pre-check that the secret still exists before confirming
  useEffect(() => {
    async function check() {
      const res = await fetch(`/api/secrets/${id}?peek=1`);
      if (res.status === 404) {
        setState({ status: "not_found" });
      }
    }
    check();
  }, [id]);

  async function handleReveal() {
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/secrets/${id}`, { method: "GET" });
      if (res.status === 404) {
        setState({ status: "not_found" });
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        setState({ status: "error", message: data.error ?? "Failed to retrieve secret." });
        return;
      }
      const { content } = await res.json();
      setState({ status: "revealed", content });
    } catch {
      setState({ status: "error", message: "Network error. Please try again." });
    }
  }

  function handleDone() {
    setState({ status: "burned" });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-red-600/20 mb-2">
            <span className="text-3xl">🔥</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-100">
            Just Once
          </h1>
        </div>

        {/* States */}
        {state.status === "confirm" && (
          <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-5 text-center">
            <p className="text-neutral-300 text-sm leading-relaxed">
              Someone shared a secret with you. Once you reveal it, it will be{" "}
              <span className="text-red-400 font-semibold">permanently deleted</span>{" "}
              — you cannot view it again.
            </p>
            <button
              onClick={handleReveal}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition"
            >
              Reveal &amp; destroy secret
            </button>
            <button
              onClick={() => router.push("/")}
              className="w-full py-2 text-xs text-neutral-600 hover:text-neutral-400 transition"
            >
              Never mind
            </button>
          </div>
        )}

        {state.status === "loading" && (
          <div className="text-center text-neutral-500 text-sm animate-pulse">
            Retrieving and destroying…
          </div>
        )}

        {state.status === "revealed" && (
          <div className="space-y-4">
            <div className="rounded-xl bg-neutral-900 border border-red-900/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-red-400 text-xs font-medium uppercase tracking-wider">
                <span>🔓</span>
                <span>Secret — last time you&apos;ll see this</span>
              </div>
              <p className="text-neutral-100 text-sm leading-relaxed whitespace-pre-wrap break-words">
                {state.content}
              </p>
            </div>
            <p className="text-neutral-600 text-xs text-center">
              This message has been deleted from our servers.
            </p>
            <button
              onClick={handleDone}
              className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-neutral-200 text-sm font-medium transition"
            >
              Close
            </button>
          </div>
        )}

        {state.status === "burned" && (
          <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-6 text-center space-y-3">
            <span className="text-4xl">💨</span>
            <p className="text-neutral-400 text-sm">
              The secret is gone. Like it never existed.
            </p>
            <button
              onClick={() => router.push("/")}
              className="mt-2 text-xs text-neutral-600 hover:text-neutral-400 underline underline-offset-2 transition"
            >
              Create your own secret →
            </button>
          </div>
        )}

        {state.status === "not_found" && (
          <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-6 text-center space-y-3">
            <span className="text-4xl">🚫</span>
            <p className="text-neutral-300 text-sm font-medium">
              Secret not found
            </p>
            <p className="text-neutral-500 text-xs leading-relaxed">
              This link has already been used, never existed, or was expired.
              It&apos;s gone for good.
            </p>
            <button
              onClick={() => router.push("/")}
              className="mt-2 text-xs text-neutral-600 hover:text-neutral-400 underline underline-offset-2 transition"
            >
              Create a new secret →
            </button>
          </div>
        )}

        {state.status === "error" && (
          <div className="rounded-xl bg-neutral-900 border border-red-900/40 p-6 text-center space-y-3">
            <span className="text-4xl">⚠️</span>
            <p className="text-red-400 text-sm">{state.message}</p>
            <button
              onClick={() => setState({ status: "confirm" })}
              className="text-xs text-neutral-600 hover:text-neutral-400 underline underline-offset-2 transition"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
