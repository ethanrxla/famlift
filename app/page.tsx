"use client";

import { useState } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setAnswer("");

    // Send the question to our back end (app/api/ask/route.ts)
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await response.json();

    setAnswer(data.answer);
    setLoading(false);
  }

  return (
    <main className="container">
      <header>
        <h1>Community Helper</h1>
        <p className="tagline">
          Ask a question and we&apos;ll point you to local services that can help.
        </p>
      </header>

      <form className="ask-form" onSubmit={handleSubmit}>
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
        {loading && <p className="loading">Searching…</p>}
        {!loading && answer && <p className="answer">{answer}</p>}
        {!loading && !answer && (
          <p className="empty">Your answers will appear here.</p>
        )}
      </section>
    </main>
  );
}
