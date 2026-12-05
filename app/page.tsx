"use client";

import { useState } from "react";
import type { Service } from "@/lib/retrieve";

const GENERIC_ERROR = "Something went wrong, please try again.";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState<Service[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Don't send an empty question.
    if (!question.trim()) {
      setAnswer("");
      setResults([]);
      setError("Please type a question first.");
      return;
    }

    setLoading(true);
    setAnswer("");
    setResults([]);
    setError("");

    try {
      // Send the question to our back end (app/api/ask/route.ts)
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // 400 = our friendly validation message, 500 = server problem.
        setError(data.error ?? GENERIC_ERROR);
        return;
      }

      setAnswer(data.answer);
      setResults(data.results ?? []);
    } catch {
      // The request never reached the server (offline, server stopped...).
      setError(GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>Community Helper</h1>
        <p className="tagline">
          Ask a question and we&apos;ll point you to local services that can help.
        </p>
      </header>

      <form className="ask-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="question" className="label">
          What do you need help with?
        </label>
        <div className="ask-row">
          <input
            id="question"
            type="text"
            className="ask-input"
            placeholder="e.g. I need food for my kids"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            autoComplete="off"
          />
          <button type="submit" className="ask-button" disabled={loading}>
            {loading ? "Searching…" : "Ask"}
          </button>
        </div>
      </form>

      <section className="results" aria-live="polite">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="loading">Searching…</p>}
        {!loading && answer && <p className="answer">{answer}</p>}
        {!loading &&
          results.map((service) => (
            <article key={service.id} className="card">
              <span className="category">{service.category}</span>
              <h2>{service.name}</h2>
              <p>{service.description}</p>
              <dl>
                <dt>Hours</dt>
                <dd>{service.hours}</dd>
                <dt>Where</dt>
                <dd>{service.location}</dd>
                <dt>Contact</dt>
                <dd>{service.contact}</dd>
              </dl>
            </article>
          ))}
        {!loading && !answer && !error && (
          <p className="empty">Your answers will appear here.</p>
        )}
      </section>
    </main>
  );
}
