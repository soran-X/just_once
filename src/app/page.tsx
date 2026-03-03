"use client";

import { useState } from "react";

export default function HomePage() {
  const [message, setMessage] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/secrets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create secret.");
      }

      const { id } = await res.json();
      const url = `${window.location.origin}/s/${id}`;
      setLink(url);
      setMessage("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleReset() {
    setLink(null);
    setMessage("");
    setError(null);
    setCopied(false);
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
          <p className="text-neutral-400 text-sm leading-relaxed">
            Paste a secret message. Share the link. It self-destructs after one
            view — forever gone.
          </p>
        </div>

        {!link ? (
          /* Create form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type or paste your secret message here…"
              rows={6}
              className="w-full rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-600 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:border-red-700 transition"
              disabled={loading}
            />

            {error && (
              <p className="text-red-400 text-xs px-1">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm transition"
            >
              {loading ? "Generating link…" : "Generate secret link"}
            </button>
          </form>
        ) : (
          /* Success state — show the link */
          <div className="space-y-4">
            <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                <span>✅</span>
                <span>Your secret link is ready</span>
              </div>
              <p className="text-neutral-500 text-xs leading-relaxed">
                This link can only be opened <span className="text-red-400 font-medium">once</span>. After
                the recipient views it, the message is permanently deleted.
              </p>
              <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2">
                <span className="flex-1 text-xs text-neutral-300 truncate font-mono">
                  {link}
                </span>
                <button
                  onClick={handleCopy}
                  className="shrink-0 text-xs px-3 py-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-neutral-200 text-sm font-medium transition"
            >
              Create another secret
            </button>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-neutral-700 text-xs">
          No accounts. No tracking. Messages burn on first view.
        </p>
      </div>
    </main>
  );
}
