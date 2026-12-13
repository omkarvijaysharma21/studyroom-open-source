import { useState } from "react";
import { assess, latest, type Props } from "./model";
import { syllabus, clarification } from "./syllabus";
export function Syllabus({ d, save, today }: Props) {
  const [paper, set] = useState("Prelims"),
    [query, search] = useState("");
  const papers = [
    ...new Set([...Object.keys(syllabus), ...d.topics.map((t) => t.paper)]),
  ];
  const units = Object.entries(
    Object.hasOwn(syllabus, paper) ? syllabus[paper] : {},
  ).map(([unit, text]) => ({ unit, list: text.split("|") }));
  const extra = d.topics.filter((t) => t.paper === paper).map((t) => t.title);
  if (extra.length) units.push({ unit: "Custom", list: extra });
  const progress = latest(d);
  const title = (unit: string, t: string) => [paper, unit, t].join(" / ");
  const topics = units.flatMap((u) => u.list.map((t) => title(u.unit, t)));
  return (
    <>
      <section>
        <div className="row">
          <select
            aria-label="Paper"
            value={paper}
            onChange={(e) => set(e.target.value)}
          >
            {papers.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <input
            type="search"
            aria-label="Search paper"
            placeholder="Find a topic"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <b>
            {topics.filter((t) => progress.has(t)).length} / {topics.length}{" "}
            studied
          </b>
        </div>
        <p>
          Study checklist adapted from the{" "}
          <a
            href="https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/"
            target="_blank"
            rel="noreferrer"
          >
            2026 UPSC notice
          </a>
          . Mark a topic to schedule recall.
        </p>
        <details>
          <summary>Add topic or paper</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget),
                p = String(fields.get("paper")).trim(),
                t = String(fields.get("title")).trim();
              if (
                !p ||
                !t ||
                d.topics.some((x) => x.paper === p && x.title === t)
              )
                return alert("Enter a new topic and paper.");
              save({ topics: [...d.topics, { paper: p, title: t }] });
              set(p);
              search("");
              e.currentTarget.reset();
            }}
          >
            <label>
              Paper
              <input
                required
                name="paper"
                maxLength={100}
                key={paper}
                defaultValue={paper}
              />
            </label>
            <label>
              Topic
              <input required name="title" maxLength={200} />
            </label>
            <button>Add topic</button>
          </form>
        </details>
      </section>
      {units.map(({ unit, list }) => {
        const visible = list.filter((t) =>
          (unit + t + (clarification.get(t) ?? ""))
            .toLowerCase()
            .includes(query.toLowerCase()),
        );
        return visible.length ? (
          <section key={unit}>
            <h2>{unit}</h2>
            {visible.map((t) => {
              const id = title(unit, t),
                r = progress.get(id);
              return (
                <label key={t} className="item">
                  <input
                    type="checkbox"
                    checked={!!r}
                    onChange={() => {
                      if (!r)
                        save({ reviews: assess(d, id, "Studied", today) });
                      else if (
                        confirm("Clear this topic and its recall history?")
                      )
                        save({
                          reviews: d.reviews.filter((x) => x.topic !== id),
                        });
                    }}
                  />
                  <span>
                    {t}
                    {clarification.has(t) && (
                      <>
                        <br />
                        <span className="hint">{clarification.get(t)}</span>
                      </>
                    )}
                  </span>
                  {r && <small>Review {r.due}</small>}
                </label>
              );
            })}
          </section>
        ) : null;
      })}
    </>
  );
}
export function Review({ d, save, today }: Props) {
  const list = [...latest(d).values()].sort((a, b) =>
    a.due.localeCompare(b.due),
  );
  return (
    <>
      <section>
        <h2>
          {list.filter((r) => r.due <= today).length} due today or overdue
        </h2>
        <p>
          Recall the key ideas from memory. Rate your response to schedule the
          next review. “Again” marks a weak topic for tomorrow.
        </p>
        {!list.length && "Mark topics in Syllabus to build your queue."}
        {list.map((r) => (
          <details key={r.topic + d.reviews.length}>
            <summary>
              {r.topic} · {r.result === "Again" ? "Weak · " : ""}
              {r.due}
            </summary>
            <textarea
              aria-label="Recall attempt"
              placeholder="Recall from memory (temporary scratchpad)"
            />
            <div className="row">
              {(["Again", "Good", "Easy"] as const).map((result) => (
                <button
                  key={result}
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    save({ reviews: assess(d, r.topic, result, today) });
                  }}
                >
                  {result}
                </button>
              ))}
            </div>
          </details>
        ))}
      </section>
      <section>
        <h2>Revision history</h2>
        {d.reviews
          .slice()
          .reverse()
          .map((r, i) => (
            <p key={i}>
              {r.date} · {r.result} · {r.topic}
            </p>
          ))}
      </section>
    </>
  );
}
// Only retain public release titles and source URLs. Never render feed markup.
export function releases(xml: string, today: string) {
  if (/<!DOCTYPE/i.test(xml)) throw Error();
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw Error();
  return Array.from(doc.querySelectorAll("item"))
    .flatMap((item) => {
      const title = item
        .querySelector("title")
        ?.textContent?.trim()
        .slice(0, 200);
      const link = item.querySelector("link")?.textContent?.trim();
      if (!title || !link || link.length > 2000) return [];
      try {
        const url = new URL(link);
        if (
          !["pib.gov.in", "www.pib.gov.in"].includes(url.hostname) ||
          url.protocol !== "https:" ||
          url.username ||
          url.password ||
          url.port
        )
          return [];
        return [
          {
            title,
            date: today,
            kind: "PIB release",
            paper: "Prelims",
            question: "",
            body: url.href,
          },
        ];
      } catch {
        return [];
      }
    })
    .slice(0, 50);
}
const kinds = [
  "Prelims fact",
  "PIB release",
  "Mains analysis",
  "Editorial",
  "Sociology",
  "Places in the News",
  "Essay",
  "Answer writing",
];
export function Notes({ d, save, today }: Props) {
  const [query, search] = useState(""),
    [filter, set] = useState(""),
    [quiz, toggle] = useState(false);
  const questions = d.notes.filter((n) => n.question);
  return (
    <>
      <section>
        <div className="row between">
          <h2>Notebook</h2>
          <button onClick={() => toggle(!quiz)}>
            {quiz ? "Archive" : "Daily quiz"}
          </button>
        </div>
        <details>
          <summary>New note or writing practice</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget),
                get = (key: string) => String(fields.get(key)).trim();
              if (!get("title") || !get("body"))
                return alert("Enter a title and note.");
              save({
                notes: [
                  {
                    date: today,
                    title: get("title"),
                    body: get("body"),
                    question: get("question"),
                    kind: get("kind"),
                    paper: get("paper"),
                  },
                  ...d.notes,
                ],
              });
              e.currentTarget.reset();
              e.currentTarget.closest("details")!.open = false;
              search("");
              set("");
              toggle(false);
            }}
          >
            <label>
              Paper
              <select name="paper">
                {[
                  "GS I",
                  "GS II",
                  "GS III",
                  "GS IV",
                  "Prelims",
                  "Sociology",
                  "Essay",
                ].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              Format
              <select name="kind">
                {kinds
                  .filter((k) => k !== "PIB release")
                  .map((p) => (
                    <option key={p}>{p}</option>
                  ))}
              </select>
            </label>
            <label>
              Title or prompt
              <input name="title" required maxLength={200} />
            </label>
            <label>
              Notes or answer
              <textarea name="body" required maxLength={20000} />
            </label>
            <label>
              Quiz question (optional, note is the answer)
              <input name="question" maxLength={500} />
            </label>
            <button>Save note</button>
          </form>
        </details>
        <details>
          <summary>Import PIB headlines from RSS</summary>
          <p>
            Choose a saved Press Information Bureau RSS XML file. Imports up to
            50 new titles and HTTPS links only, tagged Prelims by default.
          </p>
          <input
            type="file"
            aria-label="PIB feed"
            accept=".rss,.xml"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 2000000) throw Error();
                const seen = new Set(d.notes.map((n) => n.body));
                const items = releases(await file.text(), today).filter((n) => {
                  if (seen.has(n.body)) return false;
                  seen.add(n.body);
                  return true;
                });
                if (!items.length) return alert("No new PIB links found.");
                if (confirm("Import " + items.length + " PIB headlines?"))
                  save({ notes: [...items, ...d.notes] });
              } catch {
                alert("Choose valid RSS XML under 2 MB.");
              }
            }}
          />
        </details>
        <p>
          Read public releases at{" "}
          <a href="https://www.pib.gov.in/" target="_blank" rel="noreferrer">
            PIB
          </a>{" "}
          and summarise in your own words.
        </p>
        {quiz ? (
          questions.length ? (
            Array.from(
              { length: Math.min(5, questions.length) },
              (_, i) =>
                questions[
                  (Math.floor(Date.parse(today) / 86400000) + i) %
                    questions.length
                ],
            ).map((n, i) => (
              <article key={i}>
                <h3>{n.question}</h3>
                <details>
                  <summary>Show answer</summary>
                  {n.body}
                </details>
              </article>
            ))
          ) : (
            "Add a quiz question to a note to start."
          )
        ) : (
          <>
            <div className="row">
              <input
                type="search"
                aria-label="Search notes"
                placeholder="Search archive"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <select
                aria-label="Format filter"
                value={filter}
                onChange={(e) => set(e.target.value)}
              >
                <option value="">All formats</option>
                {kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </div>
            {d.notes.map(
              (n, i) =>
                (!filter || n.kind === filter) &&
                Object.values(n)
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase()) && (
                  <details key={i}>
                    <summary>
                      {n.title} · {n.paper} · {n.kind} · {n.date}
                    </summary>
                    <p style={{ whiteSpace: "pre-wrap" }}>
                      {" "}
                      {n.kind === "PIB release" &&
                      /^https:\/\/(www\.)?pib\.gov\.in\//.test(n.body) ? (
                        <a rel="noreferrer" target="_blank" href={n.body}>
                          Read on PIB
                        </a>
                      ) : (
                        n.body
                      )}
                    </p>
                    <small>{n.body.split(/\s+/).length} words</small>{" "}
                    <button
                      className="plain"
                      onClick={() =>
                        confirm("Delete this note?") &&
                        save({ notes: d.notes.filter((x) => x !== n) })
                      }
                    >
                      Delete
                    </button>
                  </details>
                ),
            )}
          </>
        )}
      </section>
    </>
  );
}
