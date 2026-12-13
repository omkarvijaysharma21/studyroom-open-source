import { useState } from "react";
import { parse, type Props } from "./model";
export function Settings({ d, save }: Props) {
  const [message, set] = useState("");
  return (
    <>
      <section>
        <h2>Preferences</h2>
        <form
          key={JSON.stringify([
            d.name,
            d.subjects,
            d.deadline,
            d.schedule,
            d.daily,
            d.weekly,
            d.exam,
            d.intervals,
          ])}
          onSubmit={(e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget),
              get = (k: string) => String(fields.get(k)).trim();
            const subjects = [
              ...new Set(
                get("subjects")
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
              ),
            ];
            if (d.timer && !subjects.includes(d.subject))
              return set("Keep the active subject until your session ends.");
            try {
              const persisted = save(
                parse(
                  JSON.stringify({
                    ...d,
                    name: get("name"),
                    exam: get("exam"),
                    deadline: get("date"),
                    daily: +get("daily"),
                    weekly: +get("weekly"),
                    schedule: get("schedule"),
                    intervals: get("intervals").split(",").map(Number),
                    subjects,
                    subject: subjects.includes(d.subject)
                      ? d.subject
                      : subjects[0],
                  }),
                ),
              );
              set(
                persisted
                  ? "Preferences saved."
                  : "Preferences changed in memory only.",
              );
            } catch {
              set(
                "Check all fields. Use positive whole days and at least one subject.",
              );
            }
          }}
        >
          <label>
            Display name
            <input name="name" defaultValue={d.name} required maxLength={50} />
          </label>
          <label>
            Exam
            <input name="exam" defaultValue={d.exam} required maxLength={80} />
          </label>
          <label>
            Exam date
            <input type="date" name="date" defaultValue={d.deadline} />
          </label>
          <label>
            Daily hours
            <input
              name="daily"
              type="number"
              step=".25"
              min=".25"
              max="24"
              defaultValue={d.daily}
              required
            />
          </label>
          <label>
            Weekly hours
            <input
              name="weekly"
              type="number"
              step=".25"
              min=".25"
              max="168"
              defaultValue={d.weekly}
              required
            />
          </label>
          <label>
            Study schedule
            <input
              name="schedule"
              defaultValue={d.schedule}
              required
              maxLength={200}
            />
          </label>
          <label>
            Subjects, comma separated
            <textarea
              name="subjects"
              required
              defaultValue={d.subjects.join(", ")}
            />
          </label>
          <label>
            Review intervals in days
            <input
              name="intervals"
              defaultValue={d.intervals.join(", ")}
              required
            />
          </label>
          <button>Save preferences</button>
        </form>
      </section>
      <section>
        <h2>Local data</h2>
        <p>
          Records stay in this browser profile. Export a private copy before
          clearing site data. Backups are unencrypted and exclude the running
          timer.
        </p>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify({ ...d, timer: null })], {
                type: "application/json",
              }),
            );
            a.download = "studyroom-backup.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          }}
        >
          Export backup
        </button>
        <label>
          Restore backup
          <input
            type="file"
            accept=".json"
            disabled={!!d.timer}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 10_000_000) throw Error();
                const data = parse(await file.text());
                if (confirm("Replace all local records with this backup?")) {
                  const restored = save({ ...data, timer: null }, true);
                  set(
                    restored
                      ? "Backup restored."
                      : "Restore failed. Existing records are unchanged. Check available browser storage.",
                  );
                }
              } catch {
                set("Invalid or oversized backup. No records changed.");
              }
            }}
          />
        </label>
      </section>
      <p role="status">{message}</p>
    </>
  );
}
