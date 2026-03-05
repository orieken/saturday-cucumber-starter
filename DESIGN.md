sho# Saturday Framework Migration: Core & Cucumber Separation

## Objective
Migrate the `saturday` framework to a modular architecture by extracting core logic and Cucumber integration into dedicated monorepo packages. This creates a reusable foundation that can be used with other test runners (e.g., Playwright Test) while maintaining the existing Cucumber support.

We will use the existing implementation in `prototype-framework` as the source of truth for the core logic, as it already contains the robust `lib/base` and `lib/ml` structures.

## Package Architecture

### 1. `@saturday/core`
**Path:** `packages/core`
**Source:** `prototype-framework/lib` (specifically base, elements, filters, and ml)

This package contains the runner-agnostic automation library.

**Key Exports:**
- **Base Classes:** `BaseSite`, `BasePage`, `BaseElement`, `BaseFlow`
- **ML Integration:** `TrainersFacade`, `DetectorsFacade`, `BaseDetector`, etc.
- **Utilities:** `ConsoleLogger`, API/Service wrappers.

### 2. `@saturday/cucumber`
**Path:** `packages/cucumber`
**Source:** `prototype-framework/features/support` (hooks, world)

This package contains the Cucumber-specific glue code.

**Key Features:**
- **Custom World:** `SaturdayWorld` (extends standard World, adds Playwright + Saturday context)
- **Hooks:** Standardized `BeforeAll`, `Before`, `After`, `AfterAll` hooks for:
  - Browser launching/closing
  - Context creation (video, tracing)
  - Reporting integration
- **Setup:** `installSaturdayHooks()` helper function.

### 3. `playwright-cucumber-starter` (The `saturday` directory)
**Path:** `saturday`
**Role:** Template/Starter Project

This becomes a thin consumer of the above packages.

**Structure:**
- `features/`: Validates usage of `@saturday/cucumber`
- `lib/`: Site-specific implementations (extending `@saturday/core` classes)
- `cucumber.js`: Configured to use the plugin.

## Implementation Steps

### Phase 1: Workspace Initialization
1.  [x] Create `packages/core` with `package.json` and `tsconfig.json`.
2.  [x] Create `packages/cucumber` with `package.json` and `tsconfig.json`.
3.  [x] Update root `package.json` workspaces if needed (already includes `packages/*`).
*Note: Switched to `pnpm` workspace.*

### Phase 2: Core Migration
1.  [x] Copy `prototype-framework/lib/base/*` -> `packages/core/src/base/`
2.  [x] Copy `prototype-framework/lib/elements/*` -> `packages/core/src/elements/`
3.  [x] Copy `prototype-framework/lib/ml/*` -> `packages/core/src/ml/`
4.  [x] Move `ConsoleLogger` to `packages/core/src/utils/`
5.  [x] Ensure internal imports in `core` use relative paths.
6.  [x] Build and compile `@orieken/saturday-core` (renamed from `@saturday/core`).

### Phase 3: Cucumber Plugin Migration
1.  [x] Copy `prototype-framework/features/support/world/*` -> `packages/cucumber/src/world/`
2.  [x] Copy `prototype-framework/features/support/hooks/playwright/*` -> `packages/cucumber/src/hooks/`
3.  [x] Refactor `CustomWorld` to use types from `@orieken/saturday-core`.
4.  [x] Create a main entry point `index.ts` exporting `SaturdayWorld`, hooks, etc.
5.  [x] Build and compile `@orieken/saturday-cucumber` (renamed from `@saturday/cucumber`).

### Phase 4: Integration
1.  [x] Update `saturday` (starter) `package.json` to depend on the new workspace packages.
    *   Renamed to `@orieken/saturday-starter`.
2.  [x] Refactor `saturday` features/support to simple setup using `@orieken/saturday-cucumber`.
3.  [x] Verify `saturday` E2E framework initializes correctly (test runs, hooks execute).

### Future Functionality
1.  [ ] Add more specific element types (Checkbox, Select, etc.) to `@orieken/saturday-core`.
2.  [ ] Implement ML trainers/detectors logic (currently stubs).
3.  [ ] Enhance CLI for scaffolding new projects.t` adapter (if needed).
