import { useEffect, useState } from "react";
import {
  Play,
  Pause,
  Square,
  Maximize,
  Minimize,
  AudioLines,
  Timer,
  SlidersHorizontal,
} from "lucide-react";
import { clock, elapsed, finish, type Props } from "./model";
import { Hills } from "./Hills";
export function Focus({
  d,
  save,
  now,
  full,
  expand,
  sound,
  toggle,
}: Props & {
  now: number;
  full: boolean;
  expand: () => void;
  sound: boolean;
  toggle: () => void;
}) {
  const [options, show] = useState(false);
  const ms = elapsed(d, now);
  return (
    <section className={"hero " + (full ? "full" : "")}>
      <Hills />
      <div className="wash" />
      <div className="content">
        <div className="row between">
          <h2>
            <Timer />
            Focus room
          </h2>
          <div className="row tools">
            <button
              title="Ambient waves"
              aria-label="Ambient waves"
              aria-pressed={sound}
              onClick={toggle}
            >
              <AudioLines />
            </button>
            <button
              aria-label="Timer settings"
              aria-expanded={options}
              onClick={() => show(!options)}
            >
              <SlidersHorizontal />
            </button>
            <button
              aria-label={full ? "Exit fullscreen" : "Fullscreen"}
              onClick={expand}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          </div>
        </div>
        {options ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!d.timer)
                save({
                  minutes: Number(new FormData(e.currentTarget).get("minutes")),
                });
              show(false);
            }}
          >
            {d.timer ? (
              <p>Stop the session before changing timer settings.</p>
            ) : (
              <>
                <label>
                  Pomodoro minutes
                  <input
                    name="minutes"
                    type="number"
                    min="1"
                    max="240"
                    required
                    defaultValue={d.minutes}
                  />
                </label>
                <label>
                  Subject
                  <select
                    value={d.subject}
                    onChange={(e) => save({ subject: e.target.value })}
                  >
                    {d.subjects.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <button>Done</button>
          </form>
        ) : (
          <>
            <div className="time" role="timer">
              {clock(d.up ? ms : Math.max(0, d.minutes * 60000 - ms + 999))}
            </div>
            <div className="row modes">
              <select
                disabled={!!d.timer}
                aria-label="Timer mode"
                value={Number(d.up)}
                onChange={(e) => save({ up: e.target.value === "1" })}
              >
                <option value="0">Pomodoro</option>
                <option value="1">Count up</option>
              </select>
              ·
              <select
                disabled={!!d.timer}
                aria-label="Study subject"
                value={d.subject}
                onChange={(e) => save({ subject: e.target.value })}
              >
                {d.subjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="row actions">
              <button
                onClick={() =>
                  save({
                    timer: {
                      start: d.timer?.start ? 0 : Date.now(),
                      bank: elapsed(d, Date.now()),
                    },
                  })
                }
              >
                {d.timer?.start ? (
                  <>
                    <Pause fill="currentColor" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play fill="currentColor" />
                    {d.timer ? "Resume" : "Start focus"}
                  </>
                )}
              </button>
              {d.timer && (
                <button
                  className="stop"
                  onClick={() => save(finish(d, Date.now()))}
                >
                  <Square />
                  Stop
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
export function useWaves() {
  const [sound, set] = useState(false);
  useEffect(() => {
    if (!sound) return;
    const ctx = new AudioContext(),
      buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
      samples = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples.length; i++)
      samples[i] =
        (last = 0.98 * last + 0.025 * (Math.random() - 0.5)) *
        (1 - Math.cos((i * 2 * Math.PI) / samples.length) * 0.5);
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.loop = true;
    node.connect(ctx.destination);
    node.start();
    return () => {
      node.stop();
      void ctx.close();
    };
  }, [sound]);
  return { sound, toggle: () => set(!sound) };
}
