import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUpRight,
  Target,
  CalendarDays,
  CheckCheck,
  ChartNoAxesColumn,
} from "lucide-react";
import { move, occurrences, duration, type Props, type Data } from "./model";
export const total = (d: Data, date: string) =>
  d.sessions.reduce((s, x) => s + (x.date.startsWith(date) ? x.ms : 0), 0);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const week = (date: string) =>
  move(date, -((new Date(date + "T12:00").getDay() + 6) % 7));
export const percent = (ms: number, hours: number) =>
  Math.round(ms / 36000 / hours);
export function Goal({
  d,
  today,
  edit,
}: {
  d: Data;
  today: string;
  edit: () => void;
}) {
  const ms = total(d, today),
    pct = percent(ms, d.daily);
  const tasks = occurrences(d, today);
  return (
    <section className="goal">
      <div className="row between">
        <h2>
          <Target />
          Daily goal
        </h2>
        <button className="plain" aria-label="Edit goals" onClick={edit}>
          <ArrowUpRight />
        </button>
      </div>
      <div
        className="circle"
        style={{
          background:
            "conic-gradient(var(--green) " +
            Math.min(100, pct) +
            "%,var(--track) 0)",
        }}
      >
        <div>
          <strong>{pct}%</strong>
          <small>of {d.daily} hours</small>
        </div>
      </div>
      <div className="row between">
        <span>
          Studied <b>{ms ? duration(ms) : "0h 00m"}</b>
        </span>
        <span>
          Tasks{" "}
          <b>
            {tasks.filter((t) => t.done.includes(today)).length}/{tasks.length}
          </b>
        </span>
      </div>
    </section>
  );
}
export function Plan({
  d,
  today,
  save,
  compact = false,
}: Props & { compact?: boolean }) {
  const [date, pick] = useState(today),
    [adding, add] = useState(false),
    [weekly, set] = useState(false);
  const days = compact
    ? [today]
    : weekly
      ? range(7).map((i) => move(week(date), i))
      : [date];
  return (
    <section>
      <div className="row between">
        <h2>
          <CalendarDays />
          {compact ? "Today’s plan" : "Study plan"}
        </h2>
        <button className="light" onClick={() => add(!adding)}>
          {adding ? (
            "Cancel"
          ) : (
            <>
              <Plus />
              Add task
            </>
          )}
        </button>
      </div>
      {!compact && (
        <div className="row">
          <input
            type="date"
            aria-label="Plan date"
            value={date}
            onChange={(e) => e.target.value && pick(e.target.value)}
          />
          <button className="plain" onClick={() => set(!weekly)}>
            {weekly ? "Day view" : "Week view"}
          </button>
          <small>{d.schedule}</small>
        </div>
      )}
      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              title = String(f.get("title")).trim();
            if (!title) return;
            const task: Data["tasks"][number] = {
              date: String(f.get("date")),
              title,
              priority: f.get("priority") as "High",
              repeat: f.get("repeat") as "Once",
              done: [],
            };
            save({ tasks: [...d.tasks, task] });
            pick(task.date);
            add(false);
          }}
        >
          <label>
            Task
            <input autoFocus required maxLength={200} name="title" />
          </label>
          <label>
            Start date
            <input
              required
              type="date"
              name="date"
              defaultValue={compact ? today : date}
            />
          </label>
          <label>
            Priority
            <select name="priority" defaultValue="Medium">
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </label>
          <label>
            Repeat
            <select name="repeat">
              <option>Once</option>
              <option>Daily</option>
              <option>Weekly</option>
            </select>
          </label>
          <button>Save task</button>
        </form>
      )}
      {days.map((dt) => {
        const list = occurrences(d, dt);
        return (
          <div key={dt}>
            {weekly && <h3>{dt}</h3>}
            {!list.length && !adding && (
              <div className="empty">
                <CheckCheck />
                <b>No tasks planned</b>
                <small>Add a study task to get started.</small>
              </div>
            )}
            {list.map((t) => {
              const checked = t.done.includes(dt);
              return (
                <div className="item" key={t.index}>
                  <label className={checked ? "checked" : ""}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        save({
                          tasks: d.tasks.map((x, i) =>
                            i !== t.index
                              ? x
                              : {
                                  ...x,
                                  done: checked
                                    ? x.done.filter((y) => y !== dt)
                                    : [...x.done, dt],
                                },
                          ),
                        })
                      }
                    />
                    {t.title}
                  </label>
                  <small className={t.priority}>{t.priority}</small>
                  {!compact && (
                    <>
                      <small>{t.repeat}</small>
                      <button
                        className="plain"
                        aria-label={"Delete " + t.title}
                        onClick={() =>
                          confirm(
                            "Delete this task, including repeats and completion history?",
                          ) &&
                          save({
                            tasks: d.tasks.filter((_, i) => i !== t.index),
                          })
                        }
                      >
                        <Trash2 />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
      {!compact && (
        <details>
          <summary>Completion history</summary>
          {d.tasks
            .flatMap((t) => t.done.map((dt) => dt + " · " + t.title))
            .sort()
            .reverse()
            .map((s, i) => (
              <p key={i}>{s}</p>
            ))}
        </details>
      )}
    </section>
  );
}
export function Chart({
  d,
  today,
  open,
}: {
  d: Data;
  today: string;
  open?: () => void;
}) {
  const start = week(today),
    days = range(7).map((i) => move(start, i)),
    values = days.map((dt) => total(d, dt)),
    ms = values.reduce((a, b) => a + b, 0);
  return (
    <section>
      <div className="row between">
        <h2>
          <ChartNoAxesColumn />
          This week
        </h2>
        {open && (
          <button aria-label="View analytics" className="plain" onClick={open}>
            <ArrowUpRight />
          </button>
        )}
      </div>
      <p>
        <strong>{ms ? duration(ms) : "0h"}</strong> / {d.weekly}h goal ·{" "}
        {percent(ms, d.weekly)}%
      </p>
      <div className="bars">
        {values.map((v, i) => (
          <div key={i} title={duration(v)}>
            <div>
              <i
                style={{
                  height:
                    (100 * v) / Math.max(...values, d.daily * 3600000) + "%",
                }}
              />
            </div>
            <small className={days[i] === today ? "current" : ""}>
              {"MTWTFSS"[i]}
              <span className="sr">
                {days[i]} {duration(v)}
              </span>
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Analytics({ d, today }: Props) {
  const graded = d.reviews.filter((r) => r.result !== "Studied");
  return (
    <>
      <div className="grid">
        <Chart d={d} today={today} />
        <section>
          <h2>Overview</h2>
          <p>
            Today · {duration(total(d, today))} ·{" "}
            {percent(total(d, today), d.daily)}% of goal
          </p>
          <p>This month · {duration(total(d, today.slice(0, 7)))}</p>
          <p>
            Recall · {graded.filter((r) => r.result !== "Again").length}{" "}
            successful of {graded.length}
          </p>
          <h3>All-time by subject</h3>
          {d.subjects.map((s) => {
            const ms = d.sessions.reduce(
              (sum, x) => sum + (x.subject === s ? x.ms : 0),
              0,
            );
            return (
              ms > 0 && (
                <p key={s}>
                  {s} · {duration(ms)}{" "}
                  <progress aria-label={s} value={ms} max={total(d, "")} />
                </p>
              )
            );
          })}
        </section>
      </div>
      <section>
        <h2>Last 12 weeks</h2>
        <p>Darker squares mean more study time relative to your daily goal.</p>
        <div className="heat">
          {range(84).map((i) => {
            const dt = move(today, i - 83),
              v = total(d, dt);
            return (
              <i
                key={dt}
                title={dt + " · " + duration(v)}
                style={{
                  opacity: v
                    ? Math.min(1, 0.3 + v / (d.daily * 3600000))
                    : 0.09,
                }}
              />
            );
          })}
        </div>
        <h3>Weekly reports</h3>
        {range(12).map((i) => {
          const monday = move(week(today), -7 * i),
            days = range(7).map((j) => total(d, move(monday, j))),
            sum = days.reduce((a, b) => a + b, 0);
          return (
            <details key={monday}>
              <summary>
                {monday} · {duration(sum)} · {percent(sum, d.weekly)}% ·{" "}
                {days.filter(Boolean).length} active days
              </summary>
              {days.map((v, j) => (
                <p key={j}>
                  {move(monday, j)} · {duration(v)}
                </p>
              ))}
            </details>
          );
        })}
      </section>
    </>
  );
}
