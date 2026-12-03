import { ResourceGuard } from "./runtime/resource-guard.js";
import { PluginLoader } from "./runtime/plugin-loader.js";
import { nativeHealth } from "./native.js";
import { createWhatsAppAdapter } from "./adapters/whatsapp.js";

const maxConcurrentTasks = Number.parseInt(
  process.env.BOT_MAX_CONCURRENT_TASKS ?? "3",
  10
);

const resources = new ResourceGuard(
  Number.isInteger(maxConcurrentTasks) && maxConcurrentTasks > 0
    ? maxConcurrentTasks
    : 3
);

const api = {
  resources,
  logger: console,
  // Original bot command APIs will be attached during source integration.
};

const loader = new PluginLoader({
  directory: process.env.BOT_PLUGIN_DIR ?? "./plugins",
  api
});

const whatsapp = createWhatsAppAdapter();

console.info("[runtime] native:", nativeHealth());

const shouldLoadPlugins = process.env.BOT_LOAD_PLUGINS !== "false";
if (shouldLoadPlugins) await loader.loadAll();

const shutdown = async (signal) => {
  console.info(`[runtime] received ${signal}; shutting down`);
  resources.close();
  await whatsapp.stop();
  process.exitCode = 0;
};

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

if (process.env.BOT_CONNECT_WHATSAPP === "true") {
  await whatsapp.start();
} else {
  console.info(
    "[runtime] foundation initialized; WhatsApp connection awaits original adapter integration."
  );
}
