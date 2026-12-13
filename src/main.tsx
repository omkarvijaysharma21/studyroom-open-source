import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Timer,
  BookOpen,
  RotateCcw,
  Newspaper,
  ChartColumn,
  Settings2,
  CalendarCheck,
  Sun,
  Moon,
  Menu,
  X,
  Flame,
  CalendarDays,
  Feather,
  ChevronRight,
} from "lucide-react";
import "./style.css";
import {
  day,
  move,
  elapsed,
  duration,
  initial,
  key,
  parse,
  finish,
  latest,
  type Data,
} from "./model";
import { Focus, useWaves } from "./Focus";
import { Goal, Chart, Plan } from "./Plan";
import { Analytics } from "./Plan";
import { Syllabus, Review, Notes } from "./Study";
import { Settings } from "./Settings";
const pages = [
  "Dashboard",
  "Focus room",
  "Planner",
  "Syllabus",
  "Revision",
  "Current affairs",
  "Analytics",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Timer,
  CalendarCheck,
  BookOpen,
  RotateCcw,
  Newspaper,
  ChartColumn,
  Settings2,
];
const quotes = [
  "A quiet hour today makes tomorrow’s question easier.",
  "A difficult page is still progress, one paragraph at a time.",
  "Read with curiosity. Close the book and explain what remains.",
  "Small promises kept each day become a habit.",
  "Rest gives new ideas room to settle.",
  "The questions you miss today are a map for tomorrow.",
  "Begin with the next page, not the whole mountain.",
];
function App({ data }: { data: Data }) {
  const [d, update] = useState(data),
    [now, tick] = useState(Date.now),
    [page, set] = useState(0),
    [menu, show] = useState(false),
    [full, expand] = useState(false),
    [error, warn] = useState(""),
    [notice, notify] = useState("");
  const waves = useWaves(),
    today = day(0, new Date(now));
  function save(patch: Partial<Data>, requireStorage = false) {
    let persisted = true;
    const next = { ...d, ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn("");
    } catch {
      if (requireStorage) return false;
      persisted = false;
      warn(
        "Changes are only in memory. Export a backup in Settings before leaving.",
      );
    }
    update(next);
    tick(Date.now());
    return persisted;
  }
  function go(id: number) {
    set(id);
    show(false);
    expand(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const id = setInterval(
      () => tick(Date.now()),
      d.timer?.start ? 250 : 15000,
    );
    return () => clearInterval(id);
  }, [d.timer]);
  useEffect(() => {
    if (!d.up && d.timer?.start && elapsed(d, now) >= d.minutes * 60000) {
      const persisted = save(finish(d, now));
      notify(
        persisted
          ? "Focus complete. Session saved."
          : "Focus complete. Session in memory only.",
      );
    }
  }, [now, d]);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === key && e.newValue)
        try {
          update(parse(e.newValue));
        } catch {
          warn("Study data changed in another tab. Check your backup.");
        }
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        expand(false);
        show(false);
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  const props = { d, save, today };
  const active = new Set(d.sessions.map((s) => s.date));
  let streak = 0;
  for (
    let dt = active.has(today) ? today : move(today, -1);
    active.has(dt);
    dt = move(dt, -1)
  )
    streak++;
  const due = [...latest(d).values()].filter((r) => r.due <= today).length;
  const left = (Date.parse(d.deadline) - Date.parse(today)) / 86400000;
  const time = new Date(now),
    hour = time.getHours();
  return (
    <div className={d.dark ? "app dark" : "app"}>
      {menu && (
        <button
          aria-label="Close menu"
          className="scrim"
          onClick={() => show(false)}
        />
      )}
      <aside className={menu ? "visible" : ""}>
        <div className="brand">
          <img alt="" src="./icon.svg" />
          StudyRoom
        </div>
        <nav>
          {pages.map((p, i) => {
            const Icon = icons[i];
            return (
              <button
                key={p}
                aria-current={page === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon />
                {p}
                {i === 4 && due > 0 && <b>{due}</b>}
              </button>
            );
          })}
        </nav>
        <button className="exam" onClick={() => go(7)}>
          <span>
            <CalendarDays />
            {d.exam}
          </span>
          <strong>
            {!d.deadline
              ? "Set exam date"
              : left < 0
                ? "Exam passed"
                : left === 0
                  ? "Exam today"
                  : left + " days left"}
          </strong>
          <ChevronRight />
        </button>
      </aside>
      <main>
        <header>
          <button
            className="mobile plain"
            aria-label="Menu"
            onClick={() => show(true)}
          >
            <Menu />
          </button>
          <div>
            <small>
              {time.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </small>
            <h1>
              {page ? (
                pages[page]
              ) : (
                <>
                  Good{" "}
                  {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},{" "}
                  <em>{d.name}.</em>
                </>
              )}
            </h1>
          </div>
          <div className="row">
            <span className="streak">
              <Flame />
              {streak} day{streak === 1 ? "" : "s"}
            </span>
            <button
              aria-label="Toggle theme"
              className="theme"
              onClick={() => save({ dark: !d.dark })}
            >
              {d.dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        {error && <p role="alert">{error}</p>}
        {notice && (
          <div role="status">
            {notice}{" "}
            <button
              className="plain"
              aria-label="Dismiss"
              onClick={() => notify("")}
            >
              <X />
            </button>
          </div>
        )}
        {page === 0 && due > 0 && (
          <button className="light" onClick={() => go(4)}>
            {due} topics due for recall <ChevronRight />
          </button>
        )}
        {page < 2 && (
          <div className={!page ? "grid" : ""}>
            <Focus
              {...props}
              {...waves}
              now={now}
              full={full}
              expand={() => expand(!full)}
            />
            {!page && <Goal d={d} today={today} edit={() => go(7)} />}
          </div>
        )}
        {!page && (
          <>
            <div className="grid">
              <Plan {...props} compact />
              <Chart d={d} today={today} open={() => go(6)} />
            </div>
            <footer>
              <Feather />
              {quotes[Math.floor(Date.parse(today) / 86400000) % quotes.length]}
            </footer>
          </>
        )}
        {page === 1 && (
          <section>
            <h2>Session history</h2>
            {!d.sessions.length && (
              <p>Completed sessions appear here automatically.</p>
            )}
            {d.sessions.map((s, i) => (
              <div className="item" key={i}>
                {s.date} · {s.subject}
                <b>{duration(s.ms)}</b>
              </div>
            ))}
          </section>
        )}
        {page === 2 && <Plan {...props} />}
        {page === 3 && <Syllabus {...props} />}
        {page === 4 && <Review {...props} />}
        {page === 5 && <Notes {...props} />}
        {page === 6 && <Analytics {...props} />}
        {page === 7 && <Settings {...props} />}
      </main>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
try {
  const raw = localStorage.getItem(key);
  root.render(<App data={raw ? parse(raw) : initial} />);
} catch {
  root.render(
    <main>
      Unable to open study data. Check browser storage permissions. Existing
      records have been left untouched.
    </main>,
  );
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("./sw.js");
