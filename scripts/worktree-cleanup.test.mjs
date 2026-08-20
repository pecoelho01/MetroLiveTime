import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const cleanupScript = new URL("./worktree-cleanup.mjs", import.meta.url).pathname;

function git(workingDirectory, ...argumentsList) {
  return execFileSync("git", argumentsList, {
    cwd: workingDirectory,
    encoding: "utf8",
  });
}

function runCleanup(workingDirectory, worktreeRoot, ...argumentsList) {
  return execFileSync(
    process.execPath,
    [
      cleanupScript,
      "--worktree-root",
      worktreeRoot,
      "--max-age-days",
      "0",
      ...argumentsList,
    ],
    { cwd: workingDirectory, encoding: "utf8" },
  );
}

function createRepository() {
  const testDirectory = mkdtempSync(join(tmpdir(), "worktree-cleanup-"));
  const repositoryPath = join(testDirectory, "repository");
  const worktreeRoot = join(testDirectory, "worktrees");

  git(testDirectory, "init", "-b", "main", repositoryPath);
  git(repositoryPath, "config", "user.name", "Worktree Cleanup Test");
  git(repositoryPath, "config", "user.email", "worktree-cleanup@example.invalid");
  writeFileSync(join(repositoryPath, "README.md"), "test\n");
  git(repositoryPath, "add", "README.md");
  git(repositoryPath, "commit", "-m", "test: criar repositório temporário");

  return { repositoryPath, testDirectory, worktreeRoot };
}

test("a simulação identifica uma worktree segura sem a remover", (testContext) => {
  const { repositoryPath, testDirectory, worktreeRoot } = createRepository();
  testContext.after(() => rmSync(testDirectory, { force: true, recursive: true }));
  const candidatePath = join(worktreeRoot, "candidate");
  git(repositoryPath, "worktree", "add", "-b", "candidate", candidatePath, "main");
  const canonicalCandidatePath = realpathSync(candidatePath);

  const output = runCleanup(repositoryPath, worktreeRoot);

  assert.match(output, /Modo: simulação/);
  assert.match(output, /CANDIDATA\s+candidate/);
  assert.match(git(repositoryPath, "worktree", "list"), new RegExp(canonicalCandidatePath));
});

test("o modo apply remove uma worktree limpa e integrada", (testContext) => {
  const { repositoryPath, testDirectory, worktreeRoot } = createRepository();
  testContext.after(() => rmSync(testDirectory, { force: true, recursive: true }));
  const candidatePath = join(worktreeRoot, "candidate");
  git(repositoryPath, "worktree", "add", "-b", "candidate", candidatePath, "main");
  const canonicalCandidatePath = realpathSync(candidatePath);

  const output = runCleanup(repositoryPath, worktreeRoot, "--apply");

  assert.match(output, new RegExp(`REMOVIDA  ${canonicalCandidatePath}`));
  assert.doesNotMatch(git(repositoryPath, "worktree", "list"), new RegExp(canonicalCandidatePath));
});

test("o modo apply preserva worktrees com alterações locais", (testContext) => {
  const { repositoryPath, testDirectory, worktreeRoot } = createRepository();
  testContext.after(() => rmSync(testDirectory, { force: true, recursive: true }));
  const dirtyPath = join(worktreeRoot, "dirty");
  git(repositoryPath, "worktree", "add", "-b", "dirty", dirtyPath, "main");
  const canonicalDirtyPath = realpathSync(dirtyPath);
  writeFileSync(join(dirtyPath, "local.txt"), "não remover\n");

  const output = runCleanup(repositoryPath, worktreeRoot, "--apply");

  assert.match(output, /IGNORADA\s+dirty/);
  assert.match(output, /alterações locais/);
  assert.match(git(repositoryPath, "worktree", "list"), new RegExp(canonicalDirtyPath));
});

test("o modo apply preserva commits que ainda não pertencem a main", (testContext) => {
  const { repositoryPath, testDirectory, worktreeRoot } = createRepository();
  testContext.after(() => rmSync(testDirectory, { force: true, recursive: true }));
  const unmergedPath = join(worktreeRoot, "unmerged");
  git(repositoryPath, "worktree", "add", "-b", "unmerged", unmergedPath, "main");
  const canonicalUnmergedPath = realpathSync(unmergedPath);
  writeFileSync(join(unmergedPath, "feature.txt"), "trabalho por integrar\n");
  git(unmergedPath, "add", "feature.txt");
  git(unmergedPath, "commit", "-m", "test: criar alteração não integrada");

  const output = runCleanup(repositoryPath, worktreeRoot, "--apply");

  assert.match(output, /IGNORADA\s+unmerged/);
  assert.match(output, /não integrada em main/);
  assert.match(git(repositoryPath, "worktree", "list"), new RegExp(canonicalUnmergedPath));
});

test("o modo apply preserva worktrees bloqueadas", (testContext) => {
  const { repositoryPath, testDirectory, worktreeRoot } = createRepository();
  testContext.after(() => rmSync(testDirectory, { force: true, recursive: true }));
  const lockedPath = join(worktreeRoot, "locked");
  git(repositoryPath, "worktree", "add", "-b", "locked", lockedPath, "main");
  const canonicalLockedPath = realpathSync(lockedPath);
  git(repositoryPath, "worktree", "lock", lockedPath);

  const output = runCleanup(repositoryPath, worktreeRoot, "--apply");

  assert.match(output, /IGNORADA\s+locked/);
  assert.match(output, /worktree bloqueada/);
  assert.match(git(repositoryPath, "worktree", "list"), new RegExp(canonicalLockedPath));
});
