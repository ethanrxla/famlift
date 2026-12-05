// lib/coordinator.ts
// SIMULATED AI coordinator. No model is called: this is hardcoded logic
// standing in for what an LLM (e.g. an NVIDIA-hosted model) would return,
// built from the parent's walkthrough answers and the matched resources.

import type { Service } from "@/lib/retrieve";

export type Profile = {
  age: string;
  income: string;
  kids: string;
  struggle: string;
};

export type CoordinatorPlan = {
  summary: string;
  steps: { when: string; what: string }[];
  note: string;
};

type Plan = { goal: string; steps: { when: string; pick: string[]; what: string }[] };

// Hardcoded "reasoning" per need. `pick` = preferred resource ids, first match wins.
const PLANS: Record<string, Plan> = {
  math: {
    goal: "catch up in math without paying for a tutor",
    steps: [
      { when: "Tonight (15 min)", pick: ["math-antics", "khan-academy"], what: "watch one short video on the topic they're stuck on" },
      { when: "Weeknights while you're at work", pick: ["khanmigo-tutor", "library-homework-help"], what: "do homework with a free tutor that explains step by step" },
      { when: "Weekend", pick: ["schoolhouse-world", "community-tutoring-center"], what: "join a free live tutoring session to check progress" },
    ],
  },
  reading: {
    goal: "build reading confidence at home",
    steps: [
      { when: "Every evening (15 min)", pick: ["starfall", "readworks"], what: "read one passage, with audio read-aloud if needed" },
      { when: "When homework is hard", pick: ["library-homework-help", "khanmigo-tutor"], what: "get free one-on-one help with reading and writing" },
      { when: "Weekend", pick: ["community-tutoring-center", "pbs-learningmedia"], what: "practise with a volunteer tutor or a fun reading game" },
    ],
  },
  "homework help": {
    goal: "get homework done even on the days you're working",
    steps: [
      { when: "After school", pick: ["boys-girls-club"], what: "supervised homework time until you get off work" },
      { when: "Evenings 2pm - 11pm", pick: ["library-homework-help", "khanmigo-tutor"], what: "free live tutor for any subject" },
      { when: "Weekend", pick: ["community-tutoring-center"], what: "in-person help and a quiet study room" },
    ],
  },
  science: {
    goal: "make science click with short, free lessons",
    steps: [
      { when: "Tonight (10 min)", pick: ["crash-course-kids", "pbs-learningmedia"], what: "watch a short video on this week's topic" },
      { when: "Practice", pick: ["ck12", "khan-academy"], what: "free textbook chapters and practice questions" },
      { when: "When stuck", pick: ["library-homework-help", "khanmigo-tutor"], what: "ask a free tutor" },
    ],
  },
  "school supplies": {
    goal: "get every child set up for school at no cost",
    steps: [
      { when: "This Saturday", pick: ["school-supply-drive"], what: "pick up free backpacks, notebooks and calculators" },
      { when: "Ask the school", pick: ["kids-in-need"], what: "request free supplies through your child's school" },
      { when: "After school", pick: ["boys-girls-club"], what: "free supervised homework space with materials" },
    ],
  },
  "test prep": {
    goal: "prepare for upcoming tests for free",
    steps: [
      { when: "This week", pick: ["schoolhouse-world"], what: "book a free live test-prep session" },
      { when: "Daily practice (20 min)", pick: ["khan-academy", "ck12"], what: "practice questions with instant feedback" },
      { when: "Weekend", pick: ["community-tutoring-center"], what: "review with a volunteer teacher in person" },
    ],
  },
  mentoring: {
    goal: "give your kids a steady adult in their corner",
    steps: [
      { when: "Sign up this week", pick: ["big-brothers-big-sisters"], what: "get matched with a free volunteer mentor" },
      { when: "After school", pick: ["boys-girls-club"], what: "mentoring, homework help and supervision" },
      { when: "Weekend", pick: ["community-tutoring-center"], what: "study time with college-student volunteers" },
    ],
  },
};

export function coordinate(profile: Profile, results: Service[], all: Service[]): CoordinatorPlan {
  const need = profile.struggle.toLowerCase();
  const plan = PLANS[need] ?? PLANS["homework help"];
  const byId = new Map(all.map((s) => [s.id, s]));
  const kids = profile.kids === "1" ? "your child" : profile.kids === "4+" ? "your 4 or more children" : `your ${profile.kids} children`;
  const lowIncome = profile.income.startsWith("Under"); // works for USD and JMD brackets

  const steps = plan.steps.map((step) => {
    const service =
      step.pick.map((id) => byId.get(id)).find(Boolean) ?? results[0];
    return { when: step.when, what: `${service?.name ?? "A free resource"}: ${step.what}` };
  });

  // Extra step tailored to who the parent is (age, kids, income, country).
  const age = Number(profile.age);
  const extra: { id: string; when: string; what: string }[] = [];
  if (profile.income.includes("J$"))
    extra.push({ id: "path-jamaica", when: "This month", what: "apply for a school grant that also covers lunch" });
  if (age && age < 25)
    extra.push({ id: "young-parents-network", when: "For you", what: "free mentoring and childcare referrals for young parents" });
  else if (age >= 55)
    extra.push({ id: "grandfamilies", when: "For you", what: "support for grandparents raising kids, including school apps" });
  if (profile.kids === "3" || profile.kids === "4+")
    extra.push({ id: "siblings-study-group", when: "Friday nights", what: "one trip, all your kids helped at the same table" });
  if (!profile.income.startsWith("Under") && !profile.income.startsWith("Over"))
    extra.push({ id: "sliding-scale-tutoring", when: "If you want more", what: "a certified tutor priced by your income" });
  if (profile.income.startsWith("Over"))
    extra.push({ id: "private-tutoring-match", when: "If you want more", what: "a certified one-on-one tutor" });
  for (const e of extra) {
    const service = byId.get(e.id);
    if (service) steps.push({ when: e.when, what: `${service.name}: ${e.what}` });
  }

  const summary =
    `Based on your answers, here's a simple plan to help ${kids} ${plan.goal}.` +
    (lowIncome ? " Everything here is free." : "");

  const note =
    "Most of these work from a phone and outside school hours, so your kids can keep going on the days you're away at work.";

  return { summary, steps, note };
}
