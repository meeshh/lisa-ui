// Which packages get a new version, and which one. The versions are in the git tags,
// `@lisa-ui/react@0.1.0`; every `package.json` in the repository says 0.0.0.
//
//   node scripts/release.mjs plan [--major]   writes the versions and says what would go out
//   node scripts/release.mjs first 0.1.0 <package…>   the same for packages npm doesn't have yet
//   node scripts/release.mjs tag    after publishing: the tags and the releases on GitHub
import { execFileSync } from "node:child_process";
import { appendFileSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { releaseVersion } from "nx/release";

const PLAN = ".nx/release.json";
/** In a package's folder, but not in what npm gets, or only words. */
const UNPUBLISHED = [":(exclude)*.stories.tsx", ":(exclude)*.md", ":(exclude)*/tsconfig*.json"];

const run = (command, ...args) => execFileSync(command, args, { encoding: "utf8" }).trim();
const git = (...args) => run("git", ...args);
const numbers = (version) => version.split(".").map(Number);

const packages = globSync("packages/*/package.json")
  .map((file) => ({ file, dir: dirname(file), json: JSON.parse(readFileSync(file, "utf8")) }))
  .filter(({ json }) => !json.private)
  .map(({ file, dir, json }) => ({
    ...{ file, dir, name: json.name },
    needs: Object.keys({ ...json.dependencies, ...json.peerDependencies }),
    now: git("tag", "--list", `${json.name}@*`, "--sort=-v:refname")
      .split("\n")
      .map((tag) => tag.slice(json.name.length + 1))
      .find((version) => /^\d+\.\d+\.\d+$/.test(version)),
  }));

const setVersion = ({ file }, version) => {
  const text = readFileSync(file, "utf8");
  writeFileSync(file, text.replace(/"version": ".*?"/, `"version": "${version}"`));
};
/** `^` doesn't take the new one: the first number that isn't 0 changed. */
const breaks = (from, to) => {
  const [a, b] = [numbers(from), numbers(to)];
  return a[0] !== b[0] || (a[0] === 0 && a[1] !== b[1]);
};
const breaking = (version) => {
  const [major, minor] = numbers(version);
  return major ? `${major + 1}.0.0` : `0.${minor + 1}.0`;
};

const changed = ({ name, dir, now }) =>
  git("diff", "--name-only", `${name}@${now}`, "HEAD", "--", dir, ...UNPUBLISHED) !== "";

/** What the commits since its last version ask for, for each package that changed. */
const fromCommits = async (known) => {
  const projects = known.filter(changed).map(({ name }) => name);
  if (!projects.length) return new Map();
  const { projectsVersionData } = await releaseVersion({ projects });
  return new Map(
    projects.flatMap((name) => {
      const version = projectsVersionData[name]?.newVersion;
      return version ? [[name, version]] : [];
    }),
  );
};

/** Those that need one whose new version they wouldn't take go along, and those that need them. */
const takeAlong = (known, next) => {
  const now = new Map(known.map((one) => [one.name, one.now]));
  const broke = (name) => next.has(name) && breaks(now.get(name), next.get(name));
  let more = true;
  while (more) {
    const along = known.filter(({ name, needs }) => !broke(name) && needs.some(broke));
    for (const one of along) next.set(one.name, breaking(one.now));
    more = along.length > 0;
  }
};

const notesOf = ({ name, dir, now, needs }, next) => {
  if (!now) return "The first version.";
  const lines = git("log", "--format=%s", `${name}@${now}..HEAD`, "--", dir)
    .split("\n")
    .filter((subject) => /^(feat|fix|perf|revert)\b|^\w+(\(.*\))?!:/.test(subject))
    .map((subject) => `- ${subject}`);
  if (lines.length) return lines.join("\n");
  const others = needs.filter((one) => next.has(one)).map((one) => `${one}@${next.get(one)}`);
  return others.length ? `Goes with ${others.join(", ")}.` : "A major version of all packages.";
};

/** Writes the versions of all, as a package that goes out names those it needs. */
const settle = (next) => {
  const missing = new Set(packages.filter((one) => !one.now && !next.has(one.name)));
  for (const one of missing)
    console.log(`${one.name} has no version yet: scripts/first-release.sh`);
  for (const one of packages) {
    if (!missing.has(one)) setVersion(one, next.get(one.name) ?? one.now);
    const lacks = [...missing].find(({ name }) => one.needs.includes(name));
    if (lacks && next.has(one.name)) throw new Error(`${one.name} needs ${lacks.name}`);
  }
  const plan = packages
    .filter(({ name }) => next.has(name))
    .map((one) => ({
      name: one.name,
      from: one.now ?? "new",
      tag: `${one.name}@${next.get(one.name)}`,
      notes: notesOf(one, next),
    }));
  // A fresh checkout doesn't have the folder yet.
  mkdirSync(".nx", { recursive: true });
  writeFileSync(PLAN, JSON.stringify(plan));
  return plan;
};

const report = (plan) => {
  const lines = plan.length
    ? plan.map(({ tag, from, notes }) => `**${tag}** (was ${from})\n\n${notes}\n`)
    : ["Nothing to publish: no package changed since its last version."];
  console.log(`\n${lines.join("\n")}`);
  const { GITHUB_STEP_SUMMARY, GITHUB_OUTPUT } = process.env;
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
  if (GITHUB_OUTPUT)
    appendFileSync(GITHUB_OUTPUT, `packages=${plan.map(({ name }) => name).join(",")}\n`);
};

const COMMANDS = {
  plan: async (flag) => {
    const known = packages.filter(({ now }) => now);
    const next = await fromCommits(known);
    const majorOf = (version) => numbers(version)[0];
    const top = Math.max(0, ...known.map(({ now }) => majorOf(now)));
    // One of them breaks from 1.0.0 on, or the owner says so: all of them go up together.
    if (known.length && (flag === "--major" || [...next.values()].some((to) => majorOf(to) > top)))
      for (const { name } of known) next.set(name, `${top + 1}.0.0`);
    takeAlong(known, next);
    report(settle(next));
  },
  first: (version, ...names) => report(settle(new Map(names.map((name) => [name, version])))),
  tag: () => {
    const plan = JSON.parse(readFileSync(PLAN, "utf8"));
    if (!plan.length) return;
    const here = new Set(git("tag").split("\n"));
    const tags = plan.map(({ tag }) => tag);
    for (const tag of tags) if (!here.has(tag)) git("tag", tag);
    // All or none, or the next run would count from the wrong versions.
    git("push", "--atomic", "origin", ...tags.map((tag) => `refs/tags/${tag}`));
    for (const { tag, notes } of plan)
      run("gh", "release", "create", tag, "--verify-tag", "--title", tag, "--notes", notes);
  },
};

const [command, ...args] = process.argv.slice(2);
if (!COMMANDS[command]) throw new Error("plan, first or tag?");
await COMMANDS[command](...args);
