// Entry checker: four public posts, one account, no duplicates.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const addressShape = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function readList(): string[] {
  const text = readFileSync(join(sourceDir, "POSTS.json"), "utf8");
  const data = JSON.parse(text) as { posts?: unknown };
  if (!Array.isArray(data.posts)) fail("POSTS.json needs a posts list");
  return data.posts as string[];
}

function checkList(posts: string[]): void {
  if (posts.length < 1 || posts.length > 4) fail("list 1 to 4 posts");
  const unique = new Set(posts);
  if (unique.size !== posts.length) fail("posts must be different");
  for (const post of posts) {
    if (typeof post !== "string" || !addressShape.test(post)) {
      fail(`not an X post address: ${String(post)}`);
    }
  }
}

const posts = readList();
checkList(posts);
mkdirSync(targetDir, { recursive: true });
const payload = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(join(targetDir, "POSTS.json"), payload);
console.log(`ready for scoring: ${posts.length} post(s) from one account`);
for (const post of posts) console.log(post);
