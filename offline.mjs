import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
// Ship attribution with static deployments, even when the bundler strips comments.
const packages = [
  "react",
  "react-dom",
  "scheduler",
  "zod",
  "lucide-react",
  "@fontsource-variable/dm-sans",
  "@fontsource-variable/source-serif-4",
];
const notices = packages.map((name) => {
  const dir = "node_modules/" + name;
  const { version } = JSON.parse(readFileSync(dir + "/package.json", "utf8"));
  const license = readFileSync(dir + "/LICENSE", "utf8");
  const fontCredit =
    name === "@fontsource-variable/source-serif-4"
      ? "Copyright 2014 The Source Serif 4 Project Authors (https://github.com/adobe-fonts/source-serif)\n"
      : "";
  return name + " " + version + "\n" + fontCredit + license;
});
writeFileSync("dist/LICENSE.txt", readFileSync("LICENSE"));
writeFileSync("dist/THIRD_PARTY_NOTICES.txt", notices.join("\n\n"));
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map(
    (x) =>
      x.parentPath.replaceAll("\\", "/").replace(/^dist/, ".") + "/" + x.name,
  )
  .sort();
const hash = createHash("sha256");
for (const file of files) hash.update(readFileSync("dist/" + file));
writeFileSync(
  "dist/sw.js",
  `
const prefix='studyroom-'+self.registration.scope+'-',name=prefix+'${hash.digest("hex").slice(0, 16)}'
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(["./", ...files])}))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k))))))
self.addEventListener('fetch',event=>{
if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope))
event.respondWith(caches.open(name).then(async c=>await c.match(event.request,{ignoreVary:true})||fetch(event.request)))
})
`,
);
