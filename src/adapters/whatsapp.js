/**
 * WhatsApp transport boundary.
 *
 * Keep Baileys-specific code inside this adapter. The complete uploaded source
 * did not include the bot entry point or package manifest, so the exact
 * connection lifecycle and event contract must be integrated from the full
 * application source rather than guessed here.
 */
export function createWhatsAppAdapter({ logger = console } = {}) {
  return {
    async start() {
      logger.warn?.(
        "WhatsApp adapter is not connected yet; integrate the original Baileys lifecycle here."
      );
      throw new Error("WhatsApp adapter is not configured");
    },
    async stop() {
      // Intentionally empty until the original socket lifecycle is integrated.
    }
  };
}
