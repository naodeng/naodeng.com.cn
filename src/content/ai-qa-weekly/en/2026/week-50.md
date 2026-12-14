---
title: "AI-Native QA Weekly｜Week 50"
description: "Week 50 covers independent acceptance for coding agents, agent-trace evaluation, online monitoring, and test automation, alongside testing-platform and evaluation research updates."
lang: "en"
slug: "2026/week-50"
weekNumber: 50
publishedAt: "2026-12-14"
periodStart: "2026-12-07"
periodEnd: "2026-12-13"
timeZone: "Asia/Shanghai"
itemCount: 10
---

# AI-Native QA Weekly｜Week 50

This issue covers 2026-12-07 00:00 through 2026-12-13 23:59 (Asia/Shanghai) and is dated 2026-12-14. The ten developments are ranked together by how directly they affect AI-system quality assurance, with a focus on independent acceptance for coding agents, agent evaluation and regression, online quality monitoring, and test automation. Research results are limited to the papers' task sets and experimental setups; vendor and project capabilities are summarized from their original releases or firsthand reports and were not independently reproduced here. Each QA takeaway is editorial analysis based on the cited source.

## 1. Spec2Repo measures repository-building agents against behavioral specifications and tests

**Category:** Research & Trends

**Source:** arXiv · Software Engineering

**Updated:** 2026-12-09

**Summary:**

The paper introduces Spec2Repo, a benchmark for coding agents that must generate a software repository from a behavioral specification and an empty workspace. It contains 150 tasks across five programming languages. Its 16,597 tests check submissions through their declared public interfaces and are grouped into 1,962 capabilities. The authors evaluate six frontier language models under two agent scaffolds; the best model passes 73.2% of capabilities but solves only 8.7% of complete tasks on this benchmark. The paper reports that errors often appear at component handoffs: the submission contains code for a behavior, but that code is still wrong. Agents also tend to write unit tests from the same reading of the specification as the implementation, then stop when those tests pass instead of establishing that the implementation is complete. For QA, generated-code self-checks should not replace independent acceptance: derive assertions from the specification and pay particular attention to cross-component behavior. The results apply to the paper's tasks, models, and scaffold configurations.

**Link:** arXiv: https://arxiv.org/abs/2612.13254

## 2. Testkube 2.16 adds agent evaluation, delegated testing, and merge-request feedback

**Category:** Agent Testing

**Source:** Testkube · December 2026 release

**Updated:** 2026-12-08

**Summary:**

Testkube's December release notes describe agent-quality capabilities in version 2.16. An evaluator uses a judge model to score agent answers for helpfulness, groundedness, context relevance, and hallucination, and can warn or pause an agent when scores decline. MCP Servers can authenticate through an identity provider so an agent uses the permissions of the person in the conversation; tool calls are also recorded in an audit log. Teams can save testing conventions as Skills and delegate testing to Testkube through A2A. A new GitLab integration runs workflows on every merge request and returns a status, comment, and optional failure summary. AI configuration can also be managed as YAML and reviewed through code changes. For QA teams, these updates put answer quality, execution permissions, and post-change test feedback into one reviewable workflow. Before rollout, teams still need to check the release notes for token and database migration changes. These capabilities are described by the vendor and were not independently tested.

**Link:** Testkube: https://testkube.io/blog/december-2026-ai-agent-evals

## 3. Phoenix Evals 5.0.0 adds online evaluation for incoming project traces

**Category:** LLM Quality

**Source:** Arize Phoenix · GitHub release / PR #13989

**Updated:** 2026-12-12

**Summary:**

Arize Phoenix Evals 5.0.0 was released on December 12 with online, project-level evaluation. Administrators can enable LLM, code, or fixed-choice decision evaluators to process new spans, traces, or sessions as they arrive. Each evaluator can have its own filters, sampling rate, and wait time, with status, backlog, and cost visible in the project. Evaluators do not run automatically; they process only data received after they are enabled and do not backfill older traces. Phoenix also adds a playground for comparing evaluators side by side, plus matching REST, Python, TypeScript, and CLI interfaces. For QA, production data can now feed ongoing quality checks without manually exporting every trace. Before enabling the feature, teams should define the evaluator scope, sampling rules, and model-call budget; evaluation logs are retained for seven days by default, and the server uses model keys it holds. See the official merge record and release notes for the feature details.

**Link:** Release: https://github.com/arize-ai/phoenix/releases/tag/arize-phoenix-evals-v5.0.0 · Feature PR: https://github.com/Arize-ai/phoenix/pull/13989

## 4. Agentest 3.10.0 adds an MCP interface for checking agent traces

**Category:** Agent Testing

**Source:** GitHub · srpadmanabhuni/agentest CHANGELOG

**Updated:** 2026-12-13

**Summary:**

Open-source project Agentest released version 3.10.0 on December 13, adding an MCP Server that lets coding agents inspect other agents' execution traces. The changelog also adds workflows to import traces from Langfuse, LangSmith, Arize Phoenix, or an OpenTelemetry collector and run checks directly, as well as a GitHub issue flow that can return an offline report for a submitted trace. Agentest uses deterministic rules to evaluate recorded tool calls, their order, authorization, and resulting state; it does not require an LLM judge. Project documentation describes checks for unauthorized tool calls, prompt injection, false success claims, and personal-information leaks, with a pytest plugin that returns evidence for failed checks. For QA, this turns an agent's claim that a task is done into recorded execution evidence that can be reviewed in CI. The rules still cover only recorded traces and configured checks, so they cannot prove that unobserved side effects did not occur.

**Link:** CHANGELOG: https://github.com/srpadmanabhuni/agentest/blob/main/CHANGELOG.md · PyPI: https://pypi.org/project/agentest-ai/3.10.0/

## 5. QA Wolf connects GitHub pull-request tests with coding-agent fixes

**Category:** Test Automation

**Source:** QA Wolf · Automation AI changelog

**Updated:** 2026-12-10

**Summary:**

In its December 10 GitHub update, QA Wolf described a feedback loop between its testing agent and a team's coding agent. The testing agent reads a pull-request diff, selects tests that may be affected, runs them on the PR preview environment, and posts the result as a check and comment. If the project grants access to the relevant code, it can also follow changes to shared components to the user flows that may depend on them. When it finds a defect, the system can send the report, failure details, trace, and video to the coding agent. After the coding agent submits a fix PR, the testing agent reruns the relevant tests on the new preview. QA Wolf says the workflow supports Claude Code, Cursor, Codex, or a coding agent that can be started by webhook; each PR needs an existing preview deployment. QA teams should review whether test selection and failure evidence are accurate before trusting an automatic repair loop. The capabilities and results are vendor claims and were not independently verified.

**Link:** QA Wolf: https://www.qawolf.com/changelog/github-app

## 6. SoloPi Harness 2.0 demonstrates natural-language Android testing with replayable acceptance checks

**Category:** Test Automation

**Source:** TesterHome · SoloPi Harness 2.0 demonstration

**Updated:** 2026-12-10

**Summary:**

A December 10 TesterHome demonstration of SoloPi Harness 2.0 shows a workflow from natural-language control of a real Android device to a replayable acceptance test. An agent performs the requested steps on the phone; a companion view lets the tester observe or take over; the steps can then be saved as a case with a checkpoint. In the example, the expected version is 2.0.1 and the first replay passes. After a different package is installed, the page still opens but reports version 2.0.0; the report shows the failed step, expected and actual values, and a screenshot. The article also demonstrates recording the screen and collecting CPU and memory metrics while reproducing a reported slowdown; it notes that the displayed performance curve is demo data. For mobile QA, the workflow turns exploratory actions into regression checks with assertions and reproduction evidence. Actual coverage still depends on observable page state, checkpoint design, and device permissions, and the demo was not independently rerun for this issue.

**Link:** TesterHome: https://testerhome.com/topics/45230

## 7. AESAR gives development agents CI testing and failure-classification tools

**Category:** Quality Engineering

**Source:** AESAR · AI software factory changelog

**Updated:** 2026-12-13

**Summary:**

AESAR's December 13 log describes a set of tools for software-engineering agents. Agents can read, create, or take over tickets and pull requests, detect conflicts with the main branch, start CI tests, and separate new test failures from existing ones; they can also start a disposable test database. The log adds read-only cluster access with query budgets for metrics, logs, and events. A watchdog can identify alert rules that refer to nonexistent measurements, scheduled jobs that report success without doing work, and retry loops with a steady cadence. These capabilities let an agent call reviewable validation steps after changing code and help keep historical failures from being counted as new regressions. QA teams still need to review permission boundaries, isolation between disposable and production databases, and whether the no-op success rules fit their systems. This summary comes from the project's daily change log; the tools were not independently run here.

**Link:** AESAR: https://aesar-ai.de/en/changelog/

## 8. ASSAY tests harness changes at the points where agent runs diverge

**Category:** Agent Testing

**Source:** arXiv · Machine Learning

**Updated:** 2026-12-10

**Summary:**

ASSAY studies how to validate changes to an LLM agent's prompts, tools, memory, or control logic without mistaking a successful rerun for proof that a harness edit helped. It organizes successful and failed trajectories into a prefix tree to locate the states where the outcomes diverge. It then starts paired counterfactual runs from the same state, with and without the candidate change, and repeats a sequential test on held-out states that were not used to propose the edit. A change is kept only if it continues to help. The paper evaluates ASSAY on WebShop, ScienceWorld, AppWorld, and GAIA2 with Qwen3.8-27B and DeepSeek V4.1-Flash; it reports higher test scores than the compared harness-evolution methods in all eight settings and an average gain of 5.6 points under the same rollout budget. For QA, the method offers a way to localize the effect of an agent change and use held-out states to check for accidental gains. Results remain bounded by the tested tasks, models, and budgets.

**Link:** arXiv: https://arxiv.org/abs/2612.17171

## 9. ErrorBook-RSI tracks gains and regressions separately during agent self-improvement

**Category:** Agent Testing

**Source:** arXiv · Computation and Language

**Updated:** 2026-12-10

**Summary:**

The ErrorBook-RSI paper argues that final task accuracy alone can hide collateral regressions when a recursively self-improving agent gains new abilities. Its method records parent-to-candidate differences in two ledgers: regressions to repair and gains to preserve. It then performs one targeted repair and uses a noise-calibrated gate to decide whether to accept the candidate. At task level, EB-Task beat greedy selection on IMO-GradingBench with eight wins, two ties, and no losses, a gain of 3.6 percentage points. It reduced regressions by 4.0 points across three Peer Review generations. When used recursively to evolve an improver, EB-Meta reduced excess loss by nearly 90% on unseen Peer Review parents; on transfer to IMO-GradingBench it reached 56.7% accuracy with -1.4 points of excess loss. For QA, the lesson is to report new gains, old-capability regressions, and baseline noise separately instead of accepting an agent revision on one aggregate score. These results are limited to the paper's tasks and evaluation setup.

**Link:** arXiv: https://arxiv.org/abs/2612.16674

## 10. Search-Engine Bench evaluates coding agents with private held-out search queries

**Category:** Research & Trends

**Source:** arXiv · Information Retrieval

**Updated:** 2026-12-10

**Summary:**

Search-Engine Bench uses 47 realistic tasks to evaluate coding agents that build or optimize search systems. The tasks span search pipelines, backbone-model training, and retrieval-augmented generation. Each task separates development on public validation data from final isolated evaluation on private held-out queries. The paper also compares proprietary and open-weight language models paired with widely used coding-agent scaffolds. Agents produce executable solutions on most runs, but still struggle to satisfy task-specific requirements, balance search quality against latency and resource constraints, make effective use of validation feedback, and generalize to unseen queries. The authors release the benchmark data and evaluation toolkit. For QA and QE, the benchmark is a reminder that an agent-built data product should not be judged only by whether its code runs or by performance on public validation inputs: reserve independent queries and set quality, latency, and resource thresholds together. The findings concern search-system tasks and do not establish performance across all repository-level coding agents.

**Link:** arXiv: https://arxiv.org/abs/2612.16984
