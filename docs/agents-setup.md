# Agent Setup Guide (Manager, Developer, Tester)

This guide sets up a role-based workflow for this project and shows how to run it with GitHub Copilot in VS Code plus optional GitHub CLI Copilot support.

## 1. What You Are Building

You now have three role prompt files:

- `.github/agents/manager.agent.md`
- `.github/agents/developer.agent.md`
- `.github/agents/tester.agent.md`

These files are role definitions. They are not code; they are reusable operating instructions for AI sessions.

## 2. Why Separate Roles Helps

A single assistant can do planning, coding, and validation, but splitting concerns reduces mistakes.

- Manager role: owns scope, sequencing, and acceptance criteria.
- Developer role: writes minimal, high-confidence implementation patches.
- Tester role: verifies behavior and regression risk.

This mirrors a real delivery pipeline and creates cleaner handoffs.

## 2.1 If You Also Have Backend Code

This project already has backend behavior in Next.js API routes, so use the same role split with backend-specific checks.

- Treat API handlers under `src/app/api/*` as backend code.
- Treat `src/lib/types.ts` as contract-critical for frontend/backend consistency.
- Treat persistence write logic as high-risk when endpoints mutate data.

When backend changes are in scope, require these extra artifacts in the Manager handoff:

1. API contract delta (request body, response body, status codes).
2. Data compatibility statement (can old data still be read?).
3. Failure-mode checklist (validation errors, missing records, permission/state errors).

## 3. Recommended Folder Convention

Use this structure for role prompts and execution artifacts:

- `.github/agents/*.agent.md` for role definitions.
- `docs/agents-setup.md` for team-facing process docs.
- Optional: `docs/agent-runs/` for saved run logs/checklists per feature.

## 4. Step-by-Step Workflow

### Step 1: Manager Session (Plan)

Input to Manager:

- Feature or bug statement.
- Scope boundaries.
- Constraints (time, risk, release target).

Manager output should include:

1. In-scope and out-of-scope list.
2. Ordered implementation tasks.
3. Explicit acceptance criteria.
4. Handoff package for Developer.

If acceptance criteria are vague, stop and refine before coding.

### Step 2: Developer Session (Implement)

Input to Developer:

- Manager handoff package.
- Target files and behaviors.

Developer should:

1. Make smallest viable code changes.
2. Avoid unrelated refactors.
3. Run verification commands.
4. Produce concise change summary + risks.

For backend work, Developer should additionally:

1. Keep response shapes stable unless explicitly approved.
2. Validate both success and error paths for touched endpoints.
3. Ensure writes remain consistent with the external .NET backend's existing records.

Verification baseline in this repo:

```bash
npm run typecheck
npm run lint
```

### Step 3: Tester Session (Validate)

Input to Tester:

- Acceptance criteria.
- Developer summary.
- Affected routes/screens.

Tester should return:

1. Scenario matrix (expected/actual/status).
2. Defects with severity and reproduction steps.
3. Go / No-Go recommendation.

For backend changes, Tester matrix must include:

1. Positive API path (valid payload).
2. Negative API path (invalid payload or missing record).
3. Persistence verification (write then read consistency).
4. UI integration sanity (frontend still handles updated responses).

### Step 4: Close the Loop

Manager reviews Tester result and decides:

- Go (criteria met), or
- Rework (send defects back to Developer).

## 5. Running This in VS Code Copilot Chat

You can run this manually using the role files as prompt context.

Example sequence:

1. Open `.github/agents/manager.agent.md`.
2. In Copilot Chat, ask for a plan using that role and your feature request.
3. Copy Manager output into a new Developer chat and ask for implementation.
4. Copy Developer output into a Tester chat and ask for validation matrix.

Tip: keep each role in a separate chat thread so history stays focused.

## 6. Using GitHub Copilot CLI (Optional)

If you want terminal-assisted prompt generation, install GitHub CLI and Copilot extension.

### Install (Windows)

1. Install GitHub CLI (`gh`) from the official installer.
2. Authenticate:

```bash
gh auth login
```

3. Install Copilot CLI extension:

```bash
gh extension install github/gh-copilot
```

4. Validate command availability:

```bash
gh copilot --help
```

### Useful Commands

Suggest shell commands from natural language:

```bash
gh copilot suggest -t shell "run typecheck and lint for this project"
```

Explain an existing command:

```bash
gh copilot explain "npm run typecheck"
```

You can combine this with your role docs by pasting role constraints directly into the prompt text.

## 7. Practical Example Run

Feature request example: "Add filter by urgency on requests list."

1. Manager defines scope:
- Add urgency filter UI.
- Apply filter to request query/display logic.
- Add acceptance criteria for default state, selected state, empty results.

2. Developer implements:
- Update request filter component.
- Update hook/state for filtering.
- Verify no regressions in existing category/date filters.

3. Tester validates:
- Default list unchanged when no urgency selected.
- Correct subset shown for each urgency level.
- Combined filters behave predictably.

4. Manager approves or requests rework based on test matrix.

## 8. Quality Gates You Should Keep

Before finalizing any feature:

1. `npm run typecheck` passes.
2. Lint issues in touched files are resolved.
3. Behavior changes are documented in PR summary.
4. Tester has explicit Go / No-Go decision.
5. Backend contract changes are documented and validated.

## 9. Common Mistakes and Fixes

- Mistake: jumping to code before acceptance criteria.
  - Fix: force Manager checklist completion first.

- Mistake: role mixing (Developer also signing off tests).
  - Fix: keep separate chat threads and outputs.

- Mistake: broad prompts causing large refactors.
  - Fix: constrain Developer with target files and non-goals.

## 10. Suggested Prompt Starters

Manager starter:

"Act as the Manager role from `.github/agents/manager.agent.md`. Build a scoped plan and acceptance criteria for: <feature>."

Developer starter:

"Act as the Developer role from `.github/agents/developer.agent.md`. Implement this manager handoff with minimal patch size: <handoff>."

Tester starter:

"Act as the Tester role from `.github/agents/tester.agent.md`. Validate these acceptance criteria and provide a Go/No-Go matrix: <criteria + change summary>."

## 11. Current Local Status Note

On this machine, `gh` was not found in terminal, so Copilot CLI usage requires GitHub CLI installation first.
