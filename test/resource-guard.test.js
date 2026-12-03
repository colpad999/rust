import test from "node:test";
import assert from "node:assert/strict";
import { ResourceGuard } from "../src/runtime/resource-guard.js";

test("ResourceGuard never exceeds its concurrency limit", async () => {
  const guard = new ResourceGuard(2);
  let active = 0;
  let maximum = 0;

  const jobs = Array.from({ length: 8 }, () =>
    guard.run(async () => {
      active++;
      maximum = Math.max(maximum, active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      active--;
    })
  );

  await Promise.all(jobs);
  assert.equal(maximum, 2);
  assert.equal(guard.activeCount, 0);
});

test("ResourceGuard rejects queued work after close", async () => {
  const guard = new ResourceGuard(1);
  let release;
  const first = guard.run(() => new Promise((resolve) => { release = resolve; }));
  const second = guard.run(() => "should not run");

  await Promise.resolve();
  guard.close();
  release();
  await first;
  await assert.rejects(second, /closed/i);
});
