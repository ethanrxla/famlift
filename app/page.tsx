"use client";

import { useState } from "react";
import { APP_NAME } from "@/lib/config";
import type { Service } from "@/lib/retrieve";
import services from "@/data/services.json";
import { coordinate, type CoordinatorPlan, type Profile } from "@/lib/coordinator";

const MAX_LENGTH = 300;
const GENERIC_ERROR = "Something went wrong, please try again.";

// Same 3 brackets in both currencies (approx. 1 USD = 157 JMD).
const INCOME_OPTIONS = {
  USD: ["Under $25k", "$25k - $50k", "Over $50k"],
  JMD: ["Under J$4M", "J$4M - J$8M", "Over J$8M"],
};
const KIDS_OPTIONS = ["1", "2", "3", "4+"];
const STRUGGLE_OPTIONS = ["Math", "Reading", "Homework help", "Science", "School supplies", "Test prep", "Mentoring"];

export default function Home() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>({ age: "", income: "", kids: "", struggle: "" });
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState<Service[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<CoordinatorPlan | null>(null);
  const [thinking, setThinking] = useState(false);
  const [currency, setCurrency] = useState<"USD" | "JMD">("USD");

  // Turn Nisha's answers into extra search words.
  function profileWords(p: Profile): string {
    // Single-word profile tags so they don't collide with words in resource names.
    const words: string[] = [];
    // Income bracket (USD or JMD)
    if (p.income.startsWith("Under")) words.push("low-income");
    else if (p.income.startsWith("Over")) words.push("paid");
    else words.push("lowcost");
    if (p.income.includes("J$")) words.push("jamaica");
    // Parent's age
    const age = Number(p.age);
    if (age && age < 25) words.push("youngparent");
    else if (age >= 55) words.push("grandparent");
    else if (age) words.push("workingparent");
    // Number of kids
    if (p.kids === "3" || p.kids === "4+") words.push("largefamily");
    return words.join(" ");
  }

  async function ask(text: string, p: Profile = profile) {
    if (!text.trim()) {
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
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: `${text} ${profileWords(p)}`.slice(0, MAX_LENGTH) }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error ?? GENERIC_ERROR);
        return;
      }

      const found = (data.results ?? []).length;
      setAnswer(found ? `Here are ${found} free resources for ${text.toLowerCase()}:` : data.answer);
      setResults(data.results ?? []);
      if (p.struggle) {
        // Simulated AI coordinator: short "thinking" pause, then a hardcoded plan.
        setThinking(true);
        setTimeout(() => {
          setPlan(coordinate(p, data.results ?? [], services as Service[]));
          setThinking(false);
        }, 700);
      }
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  }

  function choose(field: keyof Profile, value: string) {
    const next = { ...profile, [field]: value };
    setProfile(next);
    setStep(step + 1);
    if (field === "struggle") ask(value, next);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }

  function restart() {
    setStep(0);
    setProfile({ age: "", income: "", kids: "", struggle: "" });
    setAnswer("");
    setResults([]);
    setError("");
    setQuestion("");
    setPlan(null);
  }

  const tooLong = question.length > MAX_LENGTH;

  return (
    <main className="container">
      <header>
        <h1>{APP_NAME}</h1>
        <p className="tagline">
          Free tutoring, study help and school supplies for your kids, matched to your family.
        </p>
      </header>

      {step < 4 && (
        <section className="ask-form">
          <p className="label">Question {step + 1} of 4</p>

          {step === 0 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (profile.age.trim()) setStep(1);
              }}
            >
              <label htmlFor="age" className="label">How old are you?</label>
              <div className="ask-row">
                <input
                  id="age"
                  type="number"
                  inputMode="numeric"
                  className="ask-input"
                  placeholder="e.g. 45"
                  value={profile.age}
                  onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                />
                <button type="submit" className="ask-button">Next</button>
              </div>
            </form>
          )}

          {step === 1 && (
            <>
              <p className="label">How much does your household earn a year?</p>
              <div className="examples" style={{ marginBottom: 8 }}>
                <span className="examples-label">Currency:</span>
                {(["USD", "JMD"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="chip"
                    aria-pressed={currency === c}
                    style={currency === c ? { fontWeight: 700, borderColor: "currentColor" } : undefined}
                    onClick={() => setCurrency(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="examples">
                {INCOME_OPTIONS[currency].map((o) => (
                  <button key={o} type="button" className="chip" onClick={() => choose("income", o)}>{o}</button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="label">How many children do you have?</p>
              <div className="examples">
                {KIDS_OPTIONS.map((o) => (
                  <button key={o} type="button" className="chip" onClick={() => choose("kids", o)}>{o}</button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <p className="label">What are they struggling with, academically or in the community?</p>
              <div className="examples">
                {STRUGGLE_OPTIONS.map((o) => (
                  <button key={o} type="button" className="chip" onClick={() => choose("struggle", o)}>{o}</button>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {step >= 4 && (
        <>
          <p className="hint">
            Profile: age {profile.age} · {profile.income} · {profile.kids} {profile.kids === "1" ? "child" : "children"} · needs {profile.struggle.toLowerCase()}{" "}
            <button type="button" className="chip" onClick={restart}>Start over</button>
          </p>

          <form className="ask-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="question" className="label">Anything else your kids need help with?</label>
            <div className="ask-row">
              <input
                id="question"
                type="text"
                className="ask-input"
                placeholder="e.g. my son is behind in fractions"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                autoComplete="off"
                enterKeyHint="search"
              />
              <button type="submit" className="ask-button" disabled={loading}>
                {loading ? "Searching…" : "Ask"}
              </button>
            </div>
            <div className="form-footer">
              <span className={tooLong ? "count count-over" : "count"}>
                {question.length}/{MAX_LENGTH}
              </span>
            </div>
          </form>

          <section className="results" aria-live="polite">
            {thinking && <p className="loading">AI coordinator is building your plan…</p>}
            {!thinking && plan && (
              <article className="card">
                <span className="category">AI Coordinator</span>
                <h2>Your family plan</h2>
                <p>{plan.summary}</p>
                <dl>
                  {plan.steps.map((step) => (
                    <div key={step.when} style={{ display: "contents" }}>
                      <dt>{step.when}</dt>
                      <dd>{step.what}</dd>
                    </div>
                  ))}
                </dl>
                <p className="hint">{plan.note}</p>
              </article>
            )}
            {error && <p className="error" role="alert">{error}</p>}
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
          </section>
        </>
      )}
    </main>
  );
}
