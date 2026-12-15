import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { getQASkillAvatarSrc } from "@/utils/qaskills";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourceScript = path.join(repoRoot, "scripts/sync-qaskills-from-repo.mjs");
const nodeModules = path.join(repoRoot, "node_modules");
const skillMarkdown = `---
name: sample-skill
description: A fixture Skill.
---

# Sample Skill

## When to use
- Verify avatar synchronization.
`;

let tempRoot: string;
let tempProject: string;
let upstream: string;
let copiedScript: string;

afterEach(async () => {
  if (tempRoot) await rm(tempRoot, { recursive: true, force: true });
});

async function setupWorkspace() {
  tempRoot = await mkdtemp(path.join(tmpdir(), "qaskills-avatar-sync-"));
  tempProject = path.join(tempRoot, "project");
  upstream = path.join(tempRoot, "upstream");
  copiedScript = path.join(tempProject, "scripts/sync-qaskills-from-repo.mjs");
  await mkdir(path.dirname(copiedScript), { recursive: true });
  await mkdir(path.join(tempProject, "src/data"), { recursive: true });
  await mkdir(path.join(upstream, "skills"), { recursive: true });
  await copyFile(sourceScript, copiedScript);
  await symlink(nodeModules, path.join(tempProject, "node_modules"), "dir");
}

async function createUpstreamSkills() {
  for (const lang of ["zh", "en"]) {
    const skillPath = path.join(upstream, "skills", lang, "testing-types", "sample-skill", "SKILL.md");
    await mkdir(path.dirname(skillPath), { recursive: true });
    await writeFile(skillPath, skillMarkdown);
  }
  await writeFile(path.join(upstream, "README.md"), "# Upstream\n");
  await writeFile(path.join(upstream, "README_EN.md"), "# Upstream\n");
}

async function createPng(directory: string, slug: string, color: { r: number; g: number; b: number }) {
  await mkdir(directory, { recursive: true });
  const filename = path.join(directory, `${slug}.png`);
  await sharp({ create: { width: 8, height: 8, channels: 3, background: color } }).png().toFile(filename);
}

function runSync(...args: string[]) {
  return spawnSync(process.execPath, [copiedScript, "--repo-dir", upstream, ...args], {
    cwd: tempProject,
    encoding: "utf8",
  });
}

async function expectAvatarColor(filename: string, color: "red" | "green" | "blue") {
  const pixel = await sharp(filename).resize(1, 1).removeAlpha().raw().toBuffer();
  const [red, green, blue] = pixel;
  expect(pixel.length).toBe(3);
  if (color === "red") expect(red).toBeGreaterThan(green + 80);
  if (color === "green") expect(green).toBeGreaterThan(red + 80);
  if (color === "blue") expect(blue).toBeGreaterThan(red + 80);
}

describe("QA Skill avatar synchronization", () => {
  beforeEach(setupWorkspace);

  it("generates structured sections for upstream heading variants", async () => {
    await createUpstreamSkills();
    const source = path.join(upstream, "skills/en/testing-types/sample-skill/SKILL.md");
    await writeFile(source, skillMarkdown + "\n## Progressive Disclosure and Host Adaptation\n- Read references.\n\n## Delivery Checklist\n- [ ] Record evidence.\n");
    const result = runSync();
    expect(result.status, result.stderr).toBe(0);
    const generated = await readFile(path.join(tempProject, "src/content/qaskills/en/sample-skill.md"), "utf8");
    const structured = generated.split("## Raw SKILL.md")[0];
    expect(structured).toContain("## Progressive Disclosure\n\n- Read references.");
    expect(structured).toContain("## Pre-delivery Checklist\n\n- [ ] Record evidence.");
  });

  it("prefers avatars-v2 and emits a 192px WebP", async () => {
    await createPng(path.join(upstream, "assets/employees/avatars"), "sample-skill", { r: 255, g: 0, b: 0 });
    const v2Dir = path.join(upstream, "assets/employees/avatars-v2");
    await createPng(v2Dir, "sample-skill", { r: 0, g: 255, b: 0 });
    await writeFile(path.join(v2Dir, "README.md"), "Avatar set notes\n");

    const result = runSync("--avatars-only");
    const output = path.join(tempProject, "public/images/qaskills/avatars/sample-skill.webp");

    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
    expect(result.stdout).toContain("avatar source=avatars-v2");
    const metadata = await sharp(output).metadata();
    expect({ format: metadata.format, width: metadata.width, height: metadata.height }).toEqual({
      format: "webp",
      width: 192,
      height: 192,
    });
    await expectAvatarColor(output, "green");
  });

  it("falls back to the legacy avatar directory when v2 is absent", async () => {
    await createPng(path.join(upstream, "assets/employees/avatars"), "sample-skill", { r: 0, g: 0, b: 255 });

    const result = runSync("--avatars-only");
    const output = path.join(tempProject, "public/images/qaskills/avatars/sample-skill.webp");

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("avatar source=avatars");
    await expectAvatarColor(output, "blue");
  });

  it("fails avatars-only sync when neither avatar directory exists", async () => {
    const result = runSync("--avatars-only");

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Skill avatar directory not found");
  });

  it("skips missing avatars during a full content sync", async () => {
    await createUpstreamSkills();

    const result = runSync();

    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
    expect(result.stdout).toContain("avatars=0");
    expect(await readFile(path.join(tempProject, "src/content/qaskills/zh-cn/sample-skill.md"), "utf8")).toContain("# Sample Skill");
    expect(await readFile(path.join(tempProject, "src/content/qaskills/zh-cn/sample-skill.md"), "utf8"))
      .toContain("npx skills add https://github.com/naodeng/awesome-qa-skills/tree/main/skills/zh --skill sample-skill");
    expect(await readFile(path.join(tempProject, "src/content/qaskills/en/sample-skill.md"), "utf8")).toContain("# Sample Skill");
  });

  it("does not rewrite Skill content or catalog in avatars-only mode", async () => {
    await createUpstreamSkills();
    const zhPath = path.join(tempProject, "src/content/qaskills/zh-cn/sample-skill.md");
    const enPath = path.join(tempProject, "src/content/qaskills/en/sample-skill.md");
    const catalogPath = path.join(tempProject, "src/data/qaskillsCatalog.ts");
    await mkdir(path.dirname(zhPath), { recursive: true });
    await mkdir(path.dirname(enPath), { recursive: true });
    await mkdir(path.dirname(catalogPath), { recursive: true });
    await writeFile(zhPath, "keep zh content\n");
    await writeFile(enPath, "keep en content\n");
    await writeFile(catalogPath, "keep catalog\n");
    await createPng(path.join(upstream, "assets/employees/avatars-v2"), "sample-skill", { r: 0, g: 255, b: 0 });

    const result = runSync("--avatars-only");

    expect(result.status).toBe(0);
    expect(await readFile(zhPath, "utf8")).toBe("keep zh content\n");
    expect(await readFile(enPath, "utf8")).toBe("keep en content\n");
    expect(await readFile(catalogPath, "utf8")).toBe("keep catalog\n");
  });
});

it("serves the shared avatar when a Skill has no image", async () => {
  expect(getQASkillAvatarSrc("missing-skill")).toBe("/images/qaskills/avatars/default.svg");
  expect(await readFile(path.join(repoRoot, "public/images/qaskills/avatars/default.svg"), "utf8"))
    .toContain("<svg");
});
