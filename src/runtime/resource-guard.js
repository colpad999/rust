/**
 * Small bounded task runner.
 * Prevents bursts of plugin work from creating unbounded concurrent tasks.
 */
export class ResourceGuard {
  #limit;
  #active = 0;
  #queue = [];
  #closed = false;

  constructor(limit = 3) {
    if (!Number.isInteger(limit) || limit < 1) {
      throw new TypeError("limit must be a positive integer");
    }
    this.#limit = limit;
  }

  get activeCount() {
    return this.#active;
  }

  get pendingCount() {
    return this.#queue.length;
  }

  run(task) {
    if (this.#closed) return Promise.reject(new Error("ResourceGuard is closed"));
    if (typeof task !== "function") {
      return Promise.reject(new TypeError("task must be a function"));
    }

    return new Promise((resolve, reject) => {
      this.#queue.push({ task, resolve, reject });
      this.#drain();
    });
  }

  close(reason = new Error("ResourceGuard closed")) {
    this.#closed = true;
    for (const item of this.#queue.splice(0)) item.reject(reason);
  }

  #drain() {
    while (!this.#closed && this.#active < this.#limit && this.#queue.length) {
      const item = this.#queue.shift();
      this.#active++;

      Promise.resolve()
        .then(item.task)
        .then(item.resolve, item.reject)
        .finally(() => {
          this.#active--;
          this.#drain();
        });
    }
  }
}
