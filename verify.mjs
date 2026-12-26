// Checks every day in days.json against its seal. Needs Node 18 or newer, nothing to install.
//
//   node verify.mjs            check the copy in this repo
//   node verify.mjs --update   also fetch the live numbers, refuse any changed day, and save new ones
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const API = "https://api.steadylink.io/api/stats";
const line = (d) => [d.day, d.downloads, d.bytes, d.updates].join("|");

function check(days, name) {
  let previous = "0".repeat(64);
  for (const d of days) {
    const seal = createHash("sha256").update(`${previous}|${line(d)}`).digest("hex");
    if (seal !== d.seal) throw new Error(`${name}: ${d.day} doesn't match its seal`);
    previous = seal;
  }
  console.log(`${name}: all ${days.length} days match their seals`);
}

const saved = JSON.parse(readFileSync(new URL("days.json", import.meta.url), "utf8"));
check(saved, "This repo");

if (process.argv.includes("--update")) {
  const response = await fetch(API);
  if (!response.ok) throw new Error(`${API} answered ${response.status}`);
  const live = (await response.json()).days.map(({ day, downloads, bytes, updates, seal }) => ({ day, downloads, bytes, updates, seal }));
  check(live, "Live numbers");
  if (live.length < saved.length) throw new Error("The live numbers are missing days that were already published here");
  saved.forEach((d, i) => {
    if (live[i].seal !== d.seal) throw new Error(`${d.day} changed after it was published here`);
  });
  writeFileSync(new URL("days.json", import.meta.url), `[\n${live.map((d) => `  ${JSON.stringify(d)}`).join(",\n")}\n]\n`);
  console.log(`Added ${live.length - saved.length} days`);
}
