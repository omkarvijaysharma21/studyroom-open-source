import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  key,
  initial,
  day,
  move,
  assess,
  occurrences,
  parse,
} from "../src/model";
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
test("recurrence and review intervals", () => {
  const d = structuredClone(initial);
  d.tasks.push({
    title: "Practice",
    repeat: "Weekly",
    done: [],
    date: "2028-02-29",
    priority: "High",
  });
  expect(occurrences(d, "2028-03-07")).toHaveLength(1);
  expect(occurrences(d, "2028-03-08")).toHaveLength(0);
  d.reviews = assess(d, "topic", "Studied", "2028-02-29");
  expect(assess(d, "topic", "Good", "2028-03-01").at(-1)?.due).toBe(
    "2028-03-04",
  );
  expect(() => parse("{}")).toThrow();
});
test("timer survives refresh, pauses, resumes, caps elapsed, then logs count up", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await click(page, "Timer settings");
  await page.getByLabel("Pomodoro minutes").fill("1");
  await click(page, "Done");
  await click(page, "Start focus");
  await page.clock.fastForward(10000);
  await page.reload();
  await click(page, "Pause");
  const value = await page.getByRole("timer").innerText();
  expect(value).toMatch(/00:(50|49|48)/);
  await page.clock.fastForward(60000);
  expect(await page.getByRole("timer").innerText()).toBe(value);
  await click(page, "Resume");
  await page.clock.fastForward(70000);
  await expect(page.getByRole("status")).toContainText("complete");
  await page.getByLabel("Timer mode").selectOption("1");
  await page.getByLabel("Study subject").selectOption("CSAT");
  await click(page, "Start focus");
  await page.clock.fastForward(5000);
  await click(page, "Stop");
  await click(page, "Focus room");
  await expect(page.locator(".item")).toHaveCount(2);
  await expect(page.locator(".item").last()).toContainText("1m");
  await expect(page.locator(".item").first()).toContainText("CSAT");
  await click(page, "Fullscreen");
  await page.keyboard.press("Escape");
  await expect(page.locator(".full")).toHaveCount(0);
});
test("plan, study, recall, write and quiz", async ({ page }) => {
  await page.goto("/");
  await click(page, "Add task");
  await page.locator("[name=title]").fill("Review rivers");
  await page.getByLabel("Repeat").selectOption("Daily");
  await click(page, "Save task");
  await page.getByText("Review rivers").click();
  await click(page, "Planner");
  await click(page, "Week view");
  await expect(page.locator("input:checked")).toHaveCount(1);
  await click(page, "Syllabus");
  await page
    .getByRole("combobox", { name: "Paper" })
    .selectOption("Sociology II");
  await page.getByRole("checkbox").first().check();
  await page.locator("nav button").nth(4).click();
  await page.locator("summary").first().click();
  await click(page, "Again");
  await expect(page.locator("summary")).toContainText("Weak");
  await click(page, "Current affairs");
  await page.locator("summary").first().click();
  await page.getByLabel("Title or prompt").fill("Example");
  await page.getByLabel("Notes or answer").fill("Example answer");
  await page.getByLabel("Quiz question").fill("Example question");
  await click(page, "Save note");
  await click(page, "Daily quiz");
  await page.getByText("Show answer").click();
  await expect(page.getByText("Example answer")).toBeVisible();
});
test("backup round trip and invalid input", async ({ page }) => {
  await page.goto("/");
  await click(page, "Settings");
  const name = page.getByLabel("Display name");
  await name.fill("Example");
  await click(page, "Save preferences");
  const downloaded = page.waitForEvent("download");
  await click(page, "Export backup");
  const file = await downloaded;
  await name.fill("Changed");
  await click(page, "Save preferences");
  page.on("dialog", (dialog) => dialog.accept());
  const upload = page.locator("[type=file]");
  await upload.setInputFiles(await file.path());
  await expect(name).toHaveValue("Example");
  await upload.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("status")).toContainText("Invalid");
  await page.reload();
  await expect(page.locator("h1")).toContainText("Example");
});
test("offline reload", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("timer")).toBeVisible();
});
for (const width of [390, 768, 1440])
  test("layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.clock.setFixedTime(new Date(2026, 9, 15, 9, 0));
    const today = day(0, new Date(2026, 9, 15));
    const sample = {
      ...initial,
      name: "Asha",
      deadline: "2027-05-23",
      exam: "CSE practice",
      subject: "GS II",
      sessions: [2, 4, 5, 3, 2, 4, 1].map((n, i) => ({
        date: move(today, -i),
        subject: "GS II",
        ms: n * 3600000,
      })),
      tasks: [
        "Revise fundamental rights",
        "Practice CSAT comprehension",
        "Read the daily editorial",
        "Outline a sociology answer",
      ].map((title, i) => ({
        title,
        date: today,
        repeat: "Once",
        priority: ["High", "High", "Medium", "Low"][i],
        done: i === 0 ? [today] : [],
      })),
    };
    await page.addInitScript(
      ([k, v]) => localStorage.setItem(k, v),
      [key, JSON.stringify(sample)],
    );
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    if (process.env.SCREENSHOTS && width !== 768)
      await page.screenshot({ path: "docs/" + width + ".png", fullPage: true });
    for (let i = 0; i < 8; i++) {
      if (width <= 960) await click(page, "Menu");
      await page.locator("nav button").nth(i).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        "page " + i,
      ).toBeLessThanOrEqual(width);
    }
  });
test("WCAG automated scan", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator("nav button").first()).toBeFocused();
  for (const dark of [false, true]) {
    if (dark) await click(page, "Toggle theme");
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  }
});
test("PIB RSS only accepts public PIB links", async ({ page }) => {
  await page.goto("/");
  await click(page, "Current affairs");
  await page.getByText("Import PIB headlines from RSS").click();
  page.on("dialog", (d) => d.accept());
  await page.getByLabel("PIB feed").setInputFiles({
    name: "feed.xml",
    mimeType: "application/xml",
    buffer: Buffer.from(
      "<rss><channel><item><title>Example release</title><link>https://pib.gov.in/example</link><description>Article text</description></item><item><title>Other site</title><link>https://example.org</link></item></channel></rss>",
    ),
  });
  await expect(page.getByText(/Example release/)).toHaveCount(1);
  expect(
    await page.evaluate(() => localStorage.getItem("studyroom.v1")),
  ).not.toMatch(/Other site|Article text/);
});
import { syllabus, clarification } from "../src/syllabus";
test("2026 CSE coverage by paper, unit and Sociology subunit", () => {
  const expected: Record<string, number[]> = {
    Prelims: [7],
    CSAT: [7],
    "GS I": [5, 4, 4],
    "GS II": [9, 7, 4],
    "GS III": [10, 5, 5],
    "GS IV": [11],
    "Sociology I": [3, 5, 3, 6, 4, 3, 4, 3, 5, 5],
    "Sociology II": [3, 4, 2, 3, 4, 3, 5, 2, 3, 4, 5, 4, 5, 4, 6],
    Essay: [3],
    "Qualifying languages": [4, 5],
    Interview: [3],
  };
  const all = new Set<string>();
  for (const [paper, counts] of Object.entries(expected)) {
    const groups = Object.values(syllabus[paper]).map((x) => x.split("|"));
    expect(groups.map((x) => x.length)).toEqual(counts);
    for (const topics of groups) {
      expect(new Set(topics).size).toBe(topics.length);
      for (const t of topics) {
        expect(t.trim()).toBeTruthy();
        all.add(t);
      }
    }
  }
  for (const title of clarification.keys()) expect(all.has(title)).toBeTruthy();
});
test("keyboard, ambient control, custom targets and analytics", async ({
  page,
}) => {
  await page.goto("/");
  await click(page, "Ambient waves");
  await expect(page.getByLabel("Ambient waves")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click(page, "Ambient waves");
  await click(page, "Edit goals");
  await page.getByLabel("Daily hours").fill("4");
  await page.getByLabel("Subjects, comma separated").fill("History, Geography");
  await page.getByLabel("Exam date").fill("2031-10-01");
  await click(page, "Save preferences");
  await page.reload();
  await expect(page.getByLabel("Study subject")).toHaveValue("History");
  await expect(page.getByText("of 4 hours")).toBeVisible();
  await click(page, "View analytics");
  await expect(page.locator(".heat i")).toHaveCount(84);
  await expect(page.locator("summary")).toHaveCount(12);
});
test("storage failure shows recovery advice without erasing data", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studyroom.v1", "unreadable"),
  );
  await page.goto("/");
  await expect(page.getByText(/Unable to open study data/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("studyroom.v1"))).toBe(
    "unreadable",
  );
});
test("a failed restore leaves both the active and saved profile intact", async ({
  page,
}) => {
  await page.goto("/");
  await click(page, "Settings");
  const name = page.getByLabel("Display name");
  await name.fill("Original");
  await click(page, "Save preferences");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  page.on("dialog", (d) => d.accept());
  await page.locator("[type=file]").setInputFiles({
    name: "test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...initial, name: "Replacement" })),
  });
  await expect(page.getByRole("status")).toContainText("Restore failed");
  await expect(name).toHaveValue("Original");
  await page.reload();
  await expect(page.locator("h1")).toContainText("Original");
});
test("production files include project and third-party licence notices", async ({
  request,
}) => {
  const license = await request.get("/LICENSE.txt");
  expect(await license.text()).toContain("MIT License");
  const notices = await (await request.get("/THIRD_PARTY_NOTICES.txt")).text();
  for (const credit of [
    "Meta Platforms",
    "Colin McDonnell",
    "Lucide Icons",
    "Cole Bemis",
    "DM Sans Project Authors",
    "Source Serif 4 Project Authors",
    "SIL OPEN FONT LICENSE",
  ])
    expect(notices).toContain(credit);
});
test("ordinary study activity makes no third-party requests", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (
      url.protocol.startsWith("http") &&
      url.origin !== "http://127.0.0.1:4173"
    )
      external.push(url.hostname);
  });
  await page.goto("/");
  await click(page, "Start focus");
  await click(page, "Stop");
  await click(page, "Current affairs");
  await click(page, "Syllabus");
  await page.evaluate(() => document.fonts.ready);
  expect(external).toEqual([]);
});
