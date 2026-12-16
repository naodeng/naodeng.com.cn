#!/usr/bin/env node
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, "..");
const REPO_URL = "https://github.com/naodeng/awesome-qa-prompt.git";

const CANONICAL_PROMPT = { dir: "Standard-version", value: "Standard" };

export const WORKFLOWS = {
  "daily-testing-workflow.md": { type: "daily", order: 1 },
  "sprint-testing-workflow.md": { type: "sprint", order: 2 },
  "release-testing-workflow.md": { type: "release", order: 3 },
};

const LANGUAGE_MAP = {
  en: "en",
  zh: "zh-cn",
};

// Map the upstream virtual catalog to the site's existing ten browsing areas.
const CATALOG_CATEGORY_ORDERS = {
  "Discovery and Requirements Analysis": 1,
  "Solution Design and Test Strategy": 1,
  "Test Design and Preparation": 2,
  "Test Execution and Analysis": 2,
  "Release, Defects, and Reporting": 8,
  "Requirements and Shift Left": 1,
  "Reliability and Security": 6,
  "Quality Engineering and Productivity": 10,
  "Development and Continuous Integration": 4,
  "Test Data and Automation Implementation": 4,
  "Test Execution and Regression Intelligence": 4,
  "Performance Engineering and Capacity Decisions": 5,
  "Retrospective and Continuous Improvement": 8,
  "API, contracts and integration extensions": 3,
  "Release and Production Verification": 9,
  "Production Operations and Incident Response": 9,
  "AI Feature Requirements and Risk": 10,
  "LLM and Prompt Evaluation Design": 10,
  "Agent, Tool, and Safety Testing": 10,
  "Cross-cutting governance": 8,
};

// Some upstream groups span multiple site areas. Keep their exceptions explicit.
const CATALOG_CATEGORY_EXCEPTIONS = {
  "ai-test-failure-triage": 10,
  "ai-test-repair": 10,
  "contract-drift-analysis": 3,
  "security-testing": 6,
  "self-healing-test-review": 4,
  "test-evidence-integrity-review": 8,
  "test-execution-evidence-collection": 8,
  "test-repair-validation": 8,
  "test-result-provenance-review": 8,
  "api-design-quality-review": 3,
  "database-design-quality-review": 7,
  "observability-design-review": 9,
  "test-gap-analysis": 8,
  "quality-evidence-integrity-review": 8,
  "quality-friction-analysis": 8,
  "test-evidence-traceability": 8,
  "agent-generated-pr-validation": 10,
  "ai-bugfix-verification": 10,
  "ai-code-change-verification": 10,
  "ai-generated-code-review": 10,
  "ai-generated-code-verification": 10,
  "api-error-contract-testing": 3,
  "api-test-bruno": 3,
  "api-test-postman": 3,
  "api-test-restassure": 3,
  "api-test-supertest": 3,
  "cdc-consistency-testing": 7,
  "data-migration-validation": 7,
  "data-pipeline-testing": 7,
  "data-quality-rule-design": 7,
  "data-reconciliation-testing": 7,
  "test-data-requirement-analysis": 7,
  "test-environment-readiness-review": 7,
  "database-test-design": 7,
  "ai-assisted-testing": 10,
  "mock-quality-review": 3,
};

export function parseArgs(argv) {
  const options = { repoDir: "", outRoot: ROOT, failOnLangMismatch: false };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--repo-dir") options.repoDir = argv[++index] || "";
    else if (argv[index] === "--out-root") options.outRoot = resolve(argv[++index] || ROOT);
    else if (argv[index] === "--fail-on-lang-mismatch") options.failOnLangMismatch = true;
    else throw new Error(`Unknown argument: ${argv[index]}`);
  }
  return options;
}

function quoteYaml(value) {
  return `"${String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replaceAll("\r", "\\r")
    .replaceAll("\n", "\\n")}"`;
}

function firstHeading(markdown) {
  const match = markdown.match(/^#\s+(.+?)\s*$/m);
  return match?.[1]?.trim() || "";
}

export function displayPromptTitle(title) {
  return title
    .replace(/\s*[-–—:：]\s*(?:default\s*(?:version|版)?|默认版?|标准版?)\s*$/i, "")
    .trim();
}

function objectiveDescription(markdown) {
  const lines = markdown.split("\n");
  const headingIndex = lines.findIndex((line) => /^##\s+(?:🎯\s*)?(?:Objective|目标)\s*$/.test(line.trim()));
  if (headingIndex === -1) return "";
  for (const line of lines.slice(headingIndex + 1)) {
    const value = line.trim();
    if (/^##\s|^---$/.test(value)) break;
    if (value) return value;
  }
  return "";
}

function openingDescription(markdown) {
  const lines = markdown.split("\n");
  const titleIndex = lines.findIndex((line) => /^#\s+/.test(line.trim()));
  if (titleIndex === -1) return "";
  for (const line of lines.slice(titleIndex + 1)) {
    const value = line.trim();
    if (/^#{1,6}\s|^---$/.test(value)) break;
    if (value && !value.startsWith("<!--")) return value;
  }
  return "";
}

export function promptDescription(markdown, fallback) {
  const purpose = markdown.match(/<!--\s*Prompt purpose:\s*([\s\S]*?)\s*-->/i)?.[1]?.trim();
  if (purpose) return purpose;
  const objective = objectiveDescription(markdown);
  if (objective) return objective;
  const task = markdown.match(/^\*\*(?:Task|任务)[:：]\*\*\s*(.+)$/mi)?.[1]?.trim();
  if (task) return task;
  const context = markdown.match(/^\*\*(?:Context|背景)[:：]\*\*\s*(.+)$/mi)?.[1]?.trim();
  return context || openingDescription(markdown) || fallback;
}

export function parsePromptCategories(readmePath, sourceLang) {
  const categories = new Map();
  let activeCategory = null;
  const linkPattern = new RegExp(`\\]\\(\\./testing-types/${sourceLang}/([^/]+)/README\\.md\\)`, "g");

  for (const line of readFileSync(readmePath, "utf8").split("\n")) {
    const heading = line.match(/^###\s+(\d+)\.\s+(.+?)\s*$/);
    if (heading) {
      activeCategory = { title: heading[2], order: Number(heading[1]) };
      continue;
    }
    if (/^#{1,3}\s+/.test(line)) activeCategory = null;
    if (!activeCategory) continue;
    for (const match of line.matchAll(linkPattern)) {
      categories.set(match[1], activeCategory);
    }
  }
  return categories;
}

export function parseVirtualPromptCategories(catalogPath) {
  const categories = new Map();
  let sectionOrder;
  for (const line of readFileSync(catalogPath, "utf8").split("\n")) {
    const heading = line.match(/^###\s+(.+?)\s*$/);
    if (heading) {
      sectionOrder = CATALOG_CATEGORY_ORDERS[heading[1]];
      continue;
    }
    if (/^##\s+/.test(line)) sectionOrder = undefined;
    for (const match of line.matchAll(/\]\(\.\.\/\.\.\/testing-types\/en\/([^/\s)]+)\//g)) {
      const slug = match[1];
      const order = CATALOG_CATEGORY_EXCEPTIONS[slug] ?? sectionOrder;
      if (order !== undefined) categories.set(slug, order);
    }
  }
  return categories;
}

export function normalizePromptMarkdown(markdown) {
  const result = [];
  let fence;
  for (const line of markdown.split("\n")) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (marker && (!fence || (marker[0] === fence[0] && marker.length >= fence.length))) {
      fence = fence ? undefined : marker;
      result.push(line);
      continue;
    }
    if (!fence && line === "" && result.at(-1) === "") continue;
    if (!fence && /^\s*\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|\s*$/.test(line)) {
      const header = result.at(-1)?.trim();
      if (header && /^\|.*\|$/.test(header)) {
        const columns = header.split("|").length - 2;
        if (line.trim().split("|").length - 2 !== columns) {
          result.push(`| ${Array(columns).fill("---").join(" | ")} |`);
          continue;
        }
      }
    }
    result.push(line);
  }
  return result.join("\n");
}

export function selectFullPrompt(files, version, context = "prompt directory") {
  const markdownFiles = files.filter((file) => file.endsWith(".md") && basename(file) !== "README.md");
  const candidates = markdownFiles.filter((file) => {
    if (/(?:_|-)(?:lite|lean)(?:[-_.]|$)/i.test(file)) return false;
    if (/(?:-|_)(?:mobile|web|all_round)\.md$/i.test(file)) return false;
    if (version === "Standard") return /prompt\.md$/i.test(file);
    return /-full\.md$/i.test(file);
  });

  if (candidates.length !== 1) {
    throw new Error(
      `Expected exactly one canonical Full prompt in ${context} for ${version}; found ${candidates.length}: ${candidates.join(", ") || "none"}`,
    );
  }
  return candidates[0];
}

export function buildPromptDocument({ body, category, categoryOrder, lang, testingType, sourcePath, title, order }) {
  if (!body.trim()) throw new Error(`Empty prompt body: ${lang}/${testingType}`);
  const description = promptDescription(body, title);
  const frontmatter = [
    "---",
    `title: ${quoteYaml(title)}`,
    `description: ${quoteYaml(description)}`,
    `testingType: ${quoteYaml(testingType)}`,
    `category: ${quoteYaml(category)}`,
    `categoryOrder: ${categoryOrder}`,
    `sourcePath: ${quoteYaml(sourcePath)}`,
    `lang: ${quoteYaml(lang)}`,
    `order: ${order}`,
    "---",
    "",
  ].join("\n");
  return `${frontmatter}${normalizePromptMarkdown(body).replace(/\s+$/, "")}\n`;
}

export function rewriteWorkflowLinks(markdown, lang) {
  return markdown
    .replace(
      /\((?:\.\.\/)+testing-types\/(?:(?:en|zh)\/)?([^/\s)]+)\/[^)\s]+\)/g,
      `(/${lang}/prompts/$1/)`,
    )
    .replace(/\(((?:daily|sprint|release)-testing-workflow\.md)\)/g, (_, name) =>
      `(/${lang}/prompts/workflows/${WORKFLOWS[name].type}/)`)
    .replace(/href="\.\.\/(en|zh)\/((?:daily|sprint|release)-testing-workflow\.md)"/g, (_, sourceLang, name) =>
      `href="/${LANGUAGE_MAP[sourceLang]}/prompts/workflows/${WORKFLOWS[name].type}/"`);
}

export function buildWorkflowDocument({ body, lang, workflowType, order }) {
  if (!body.trim()) throw new Error(`Empty workflow body: ${lang}/${workflowType}`);
  const title = firstHeading(body);
  const description = objectiveDescription(body);
  if (!title || !description) {
    throw new Error(`Workflow ${lang}/${workflowType} requires a title and Objective description`);
  }
  const frontmatter = [
    "---",
    `title: ${quoteYaml(title)}`,
    `description: ${quoteYaml(description)}`,
    `workflowType: ${quoteYaml(workflowType)}`,
    `lang: ${quoteYaml(lang)}`,
    `order: ${order}`,
    "---",
    "",
  ].join("\n");
  return `${frontmatter}${body.replace(/\s+$/, "")}\n`;
}

function directoriesAt(directory) {
  return readdirSync(directory)
    .filter((name) => statSync(join(directory, name)).isDirectory())
    .sort();
}

function filesAt(directory) {
  return readdirSync(directory)
    .filter((name) => statSync(join(directory, name)).isFile())
    .sort();
}

function writeUnique(outputs, path, content) {
  if (outputs.has(path)) throw new Error(`Duplicate output path: ${path}`);
  outputs.add(path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf8");
}

function listMarkdownFiles(directory, base = directory) {
  if (!existsSync(directory)) return [];
  const results = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) results.push(...listMarkdownFiles(path, base));
    else if (name.endsWith(".md") && name !== "README.md") results.push(relative(base, path));
  }
  return results.sort();
}

function replaceMarkdownTree(generatedDirectory, outputDirectory) {
  mkdirSync(outputDirectory, { recursive: true });
  const generated = new Set(listMarkdownFiles(generatedDirectory));
  const existing = listMarkdownFiles(outputDirectory);
  const removed = existing.filter((path) => !generated.has(path));
  for (const path of removed) rmSync(join(outputDirectory, path), { force: true });
  for (const path of generated) {
    const destination = join(outputDirectory, path);
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(join(generatedDirectory, path), destination);
  }
  return removed;
}

function compareLanguageKeys(keys, label, options) {
  const en = new Set(keys.en);
  const zh = new Set(keys["zh-cn"]);
  const onlyEn = [...en].filter((key) => !zh.has(key));
  const onlyZh = [...zh].filter((key) => !en.has(key));
  if (!onlyEn.length && !onlyZh.length) return;
  const message = `[prompts:sync] language mismatch for ${label}: only en=${onlyEn.join(",") || "none"}; only zh-cn=${onlyZh.join(",") || "none"}`;
  if (options.failOnLangMismatch) throw new Error(message);
  console.warn(message);
}

export function syncFromRepo(repoRoot, outRoot = ROOT, options = {}) {
  const normalizedOptions = { failOnLangMismatch: false, ...options };
  const temporaryRoot = mkdtempSync(join(tmpdir(), "awesome-qa-prompt-output-"));
  const generatedRoot = join(temporaryRoot, "src/content");
  const outputs = new Set();
  const promptKeys = { en: [], "zh-cn": [] };
  const workflowKeys = { en: [], "zh-cn": [] };
  const catalogPath = join(repoRoot, "docs/catalog/prompts-index_EN.md");
  const virtualCategories = existsSync(catalogPath) ? parseVirtualPromptCategories(catalogPath) : new Map();

  try {
    for (const [sourceLang, siteLang] of Object.entries(LANGUAGE_MAP)) {
      const testingRoot = join(repoRoot, "testing-types", sourceLang);
      const workflowRoot = join(repoRoot, "Workflows", sourceLang);
      const categoryReadme = join(repoRoot, sourceLang === "zh" ? "README.md" : "README_EN.md");
      if (!existsSync(testingRoot)) throw new Error(`Missing upstream directory: ${testingRoot}`);
      if (!existsSync(workflowRoot)) throw new Error(`Missing upstream directory: ${workflowRoot}`);
      if (!existsSync(categoryReadme)) throw new Error(`Missing upstream prompt catalog: ${categoryReadme}`);
      const categoryMap = parsePromptCategories(categoryReadme, sourceLang);
      const categoriesByOrder = new Map([...categoryMap.values()].map((category) => [category.order, category]));

      for (const testingType of directoriesAt(testingRoot)) {
        const typeRoot = join(testingRoot, testingType);
        const versionRoot = join(typeRoot, CANONICAL_PROMPT.dir);
        if (!existsSync(versionRoot)) continue;
        const sourceFiles = filesAt(versionRoot);
        if (!sourceFiles.some((file) => file.endsWith(".md") && file !== "README.md")) continue;
        const sourceFile = selectFullPrompt(sourceFiles, CANONICAL_PROMPT.value, versionRoot);
        const sourceFilePath = join(versionRoot, sourceFile);
        const body = readFileSync(sourceFilePath, "utf8");
        const title = displayPromptTitle(firstHeading(body) || testingType);
        const category = categoryMap.get(testingType) ?? categoriesByOrder.get(virtualCategories.get(testingType)) ?? {
          title: siteLang === "zh-cn" ? "其他提示词" : "Other Prompts",
          order: Number.MAX_SAFE_INTEGER,
        };
        const destination = join(generatedRoot, "prompts", siteLang, `${testingType}.md`);
        writeUnique(outputs, destination, buildPromptDocument({
          body,
          category: category.title,
          categoryOrder: category.order,
          lang: siteLang,
          testingType,
          sourcePath: relative(repoRoot, sourceFilePath).replaceAll("\\\\", "/"),
          title,
          order: promptKeys[siteLang].length + 1,
        }));
        promptKeys[siteLang].push(testingType);
      }

      for (const [sourceName, workflow] of Object.entries(WORKFLOWS)) {
        const sourcePath = join(workflowRoot, sourceName);
        if (!existsSync(sourcePath)) continue;
        const body = rewriteWorkflowLinks(readFileSync(sourcePath, "utf8"), siteLang);
        const destination = join(generatedRoot, "workflows", siteLang, `${workflow.type}.md`);
        writeUnique(outputs, destination, buildWorkflowDocument({
          body,
          lang: siteLang,
          workflowType: workflow.type,
          order: workflow.order,
        }));
        workflowKeys[siteLang].push(workflow.type);
      }
    }

    compareLanguageKeys(promptKeys, "prompts", normalizedOptions);
    compareLanguageKeys(workflowKeys, "workflows", normalizedOptions);

    const removed = {
      prompts: {
        en: replaceMarkdownTree(join(generatedRoot, "prompts/en"), join(outRoot, "src/content/prompts/en")),
        "zh-cn": replaceMarkdownTree(join(generatedRoot, "prompts/zh-cn"), join(outRoot, "src/content/prompts/zh-cn")),
      },
      workflows: {
        en: replaceMarkdownTree(join(generatedRoot, "workflows/en"), join(outRoot, "src/content/workflows/en")),
        "zh-cn": replaceMarkdownTree(join(generatedRoot, "workflows/zh-cn"), join(outRoot, "src/content/workflows/zh-cn")),
      },
    };

    const syncedAt = new Date().toISOString().slice(0, 10);
    writeUnique(outputs, join(outRoot, "src/data/promptSync.json"), JSON.stringify({ syncedAt }) + "\n");
    return {
      promptCounts: { en: promptKeys.en.length, "zh-cn": promptKeys["zh-cn"].length },
      workflowCounts: { en: workflowKeys.en.length, "zh-cn": workflowKeys["zh-cn"].length },
      removed,
    };
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

function ensureRepo(repoDir) {
  if (repoDir) return { path: resolve(repoDir), cleanup: false };
  const directory = mkdtempSync(join(tmpdir(), "awesome-qa-prompt-sync-"));
  const clone = spawnSync(
    "git",
    ["clone", "--depth", "1", "--branch", "main", REPO_URL, directory],
    { encoding: "utf8" },
  );
  if (clone.status !== 0) {
    rmSync(directory, { recursive: true, force: true });
    throw new Error(`git clone failed: ${clone.stderr || clone.stdout}`);
  }
  return { path: directory, cleanup: true };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  let repo;
  try {
    repo = ensureRepo(options.repoDir);
    const result = syncFromRepo(repo.path, options.outRoot, options);
    console.log(
      `[prompts:sync] synced prompts en=${result.promptCounts.en} zh-cn=${result.promptCounts["zh-cn"]}; workflows en=${result.workflowCounts.en} zh-cn=${result.workflowCounts["zh-cn"]}; removed=${JSON.stringify(result.removed)}`,
    );
  } finally {
    if (repo?.cleanup) rmSync(repo.path, { recursive: true, force: true });
  }
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isDirectRun) main();
