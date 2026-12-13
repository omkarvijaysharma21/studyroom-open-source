import { z } from "zod";
export const key = "studyroom.v1";
export function day(offset = 0, base = new Date()) {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const move = (date: string, n: number) =>
  day(n, new Date(date + "T12:00"));
export const duration = (ms: number) =>
  ms < 60000
    ? Math.floor(ms / 1000) + "s"
    : ms < 3600000
      ? Math.floor(ms / 60000) + "m"
      : Math.floor(ms / 3600000) + "h " + Math.floor((ms / 60000) % 60) + "m";
export function clock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor((seconds / 60) % 60),
    seconds % 60,
  ]
    .slice(seconds < 3600 ? 1 : 0)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
const date = z.iso.date(),
  label = z.string().trim().min(1).max(200),
  number = z.number().nonnegative().max(1e14),
  hours = z.number().min(0.25).max(168);
const schema = z.object({
  version: z.literal(1),
  name: label,
  dark: z.boolean(),
  exam: label,
  deadline: z.union([date, z.literal("")]),
  daily: hours,
  weekly: hours,
  schedule: label,
  subjects: z.array(label).min(1),
  subject: label,
  minutes: z.int().min(1).max(240),
  up: z.boolean(),
  intervals: z.array(z.int().positive().max(3650)).min(1),
  timer: z.object({ start: number, bank: number }).nullable(),
  sessions: z.array(z.object({ date, subject: label, ms: number })),
  tasks: z.array(
    z.object({
      title: label,
      date,
      priority: z.enum(["High", "Medium", "Low"]),
      repeat: z.enum(["Once", "Daily", "Weekly"]),
      done: z.array(date),
    }),
  ),
  topics: z.array(z.object({ title: label, paper: label })),
  reviews: z.array(
    z.object({
      topic: z.string().min(1).max(500),
      date,
      result: z.enum(["Studied", "Again", "Good", "Easy"]),
      due: date,
    }),
  ),
  notes: z.array(
    z.object({
      date,
      title: label,
      paper: label,
      kind: label,
      body: z.string().trim().min(1).max(20000),
      question: z.string().max(500),
    }),
  ),
});
export type Data = z.infer<typeof schema>;
export type Props = {
  d: Data;
  save: (patch: Partial<Data>, requireStorage?: boolean) => boolean;
  today: string;
};
export const initial: Data = {
  version: 1,
  name: "Aspirant",
  dark: false,
  exam: "UPSC CSE",
  deadline: "",
  daily: 6,
  weekly: 36,
  schedule: "Morning",
  subjects: [
    "General Studies",
    "GS I",
    "GS II",
    "GS III",
    "GS IV",
    "Sociology",
    "CSAT",
    "Essay",
    "Current Affairs",
  ],
  subject: "General Studies",
  minutes: 25,
  up: false,
  intervals: [1, 3, 7, 14, 30],
  timer: null,
  sessions: [],
  tasks: [],
  topics: [],
  reviews: [],
  notes: [],
};
export function parse(raw: string) {
  const data = schema.parse(JSON.parse(raw));
  if (
    data.daily > 24 ||
    !data.subjects.includes(data.subject) ||
    data.topics.some((t) => t.paper.length > 100)
  )
    throw Error("Subject missing");
  return data;
}
export function elapsed(d: Data, now: number) {
  return d.timer
    ? d.timer.bank + (d.timer.start ? Math.max(0, now - d.timer.start) : 0)
    : 0;
}
export function finish(d: Data, now: number) {
  const total = elapsed(d, now),
    ms = d.up ? total : Math.min(total, d.minutes * 60000);
  const date = day(0, new Date(now - (total - ms)));
  return {
    timer: null,
    sessions:
      ms >= 1000
        ? [{ date, ms, subject: d.subject }, ...d.sessions]
        : d.sessions,
  };
}
export function occurrences(d: Data, date: string) {
  return d.tasks
    .map((task, index) => ({ ...task, index }))
    .filter(
      (t) =>
        t.date === date ||
        (t.date < date &&
          (t.repeat === "Daily" ||
            (t.repeat === "Weekly" &&
              (Date.parse(date) - Date.parse(t.date)) % 604800000 === 0))),
    )
    .sort(
      (a, b) =>
        ["High", "Medium", "Low"].indexOf(a.priority) -
        ["High", "Medium", "Low"].indexOf(b.priority),
    );
}
export function latest(d: Data) {
  return new Map(d.reviews.map((r) => [r.topic, r]));
}
export function assess(
  d: Data,
  topic: string,
  result: Data["reviews"][number]["result"],
  date: string,
) {
  let level = 0;
  for (const r of d.reviews)
    if (r.topic === topic)
      level =
        r.result === "Again"
          ? 0
          : level +
            Number(r.result === "Good") +
            2 * Number(r.result === "Easy");
  level += Number(result === "Good") + 2 * Number(result === "Easy");
  const due = move(
    date,
    result === "Again"
      ? 1
      : d.intervals[Math.min(level, d.intervals.length - 1)],
  );
  return [...d.reviews, { date, topic, result, due }];
}
