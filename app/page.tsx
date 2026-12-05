"use client";

import { useState } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // No API call yet. We connect this to /api/ask in the next step.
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
          <button type="submit" className="ask-button">
            Ask
          </button>
        </div>
      </form>

      <section className="results" aria-live="polite">
        <p className="empty">Your answers will appear here.</p>
      </section>
    </main>
  );
}
