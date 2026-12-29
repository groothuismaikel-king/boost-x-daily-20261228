// Hand-in program for the 20261228 Boost X round on make.fun.
//
// The scored artefact is the set of four quote posts named in
// POSTS.json: a shelf for finding agents, a route planner born
// from low bridges, a job board for AI trainers, and a solo
// builder at $250K ARR before a first hire. This program only
// proves the list is well-formed, then hands the grader the
// exact same bytes on every run. No network, no clock, one file.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entryDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const payload = readFileSync(join(entryDir, "POSTS.json"));
const parsed: unknown = JSON.parse(payload.toString("utf8"));

function reject(reason: string): never {
  console.error(`POSTS.json not accepted: ${reason}`);
  process.exit(1);
}

if (typeof parsed !== "object" || parsed === null) {
  reject("expected a JSON object at the top level");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  reject("the posts field must be an array");
}
if (posts.length === 0 || posts.length > 4) {
  reject(`expected between 1 and 4 posts, found ${posts.length}`);
}

for (const post of posts) {
  if (typeof post !== "string") {
    reject("every post entry must be a string address");
  }
  let url: URL;
  try {
    url = new URL(post);
  } catch {
    reject(`unparseable address: ${post}`);
  }
  const hostOk = url.hostname === "x.com" || url.hostname === "twitter.com";
  const pathOk = /^\/[^/]+\/status\/\d+$/.test(url.pathname);
  if (url.protocol !== "https:" || !hostOk || !pathOk) {
    reject(`not an X status address: ${post}`);
  }
}

if (new Set(posts).size !== posts.length) {
  reject("the same post address appears twice");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), payload);
console.log(`handed in ${posts.length} post address(es) unchanged`);
