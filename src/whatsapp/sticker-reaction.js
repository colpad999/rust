/**
 * Sticker annotation sender for Baileys.
 *
 * The caller must provide a fresh, upload-ready stickerMessage payload.
 * Do not hardcode encrypted mmg.whatsapp.net URLs: they can expire.
 */
export function createStickerReactionSender({
  conn,
  enabled = false,
  getStickerMessage,
  logger = console
}) {
  if (!conn || typeof conn.relayMessage !== "function") {
    throw new TypeError("A Baileys connection with relayMessage() is required");
  }
  if (typeof getStickerMessage !== "function") {
    throw new TypeError("getStickerMessage() must return a valid stickerMessage payload");
  }

  return async function sendStickerReaction(chat, parentMessageKey) {
    if (!enabled) return { skipped: true, reason: "disabled" };
    if (!chat || !parentMessageKey?.id || !parentMessageKey?.remoteJid) {
      return { skipped: true, reason: "missing-parent-message-key" };
    }

    try {
      const stickerMessage = await getStickerMessage({ chat, parentMessageKey });
      if (!stickerMessage || typeof stickerMessage !== "object") {
        throw new TypeError("getStickerMessage() returned an invalid payload");
      }

      await conn.relayMessage(chat, {
        messageContextInfo: {
          messageAssociation: {
            associationType: 11,
            parentMessageKey
          }
        },
        stickerMessage
      }, {});

      return { sent: true };
    } catch (error) {
      logger.warn?.("[sticker-reaction] failed:", error?.message ?? error);
      return { sent: false, error };
    }
  };
}

/**
 * Use this wrapper in the bot's central outgoing-message dispatcher.
 * It sends the original message first, then annotates that exact message.
 * A sticker failure never causes the original message to be treated as failed.
 */
export function createAutoStickerMessenger({
  conn,
  enabled = false,
  getStickerMessage,
  logger = console
}) {
  const react = createStickerReactionSender({
    conn,
    enabled,
    getStickerMessage,
    logger
  });

  return {
    async sendMessage(chat, content, options) {
      const sent = await conn.sendMessage(chat, content, options);
      if (enabled && sent?.key) {
        void react(chat, sent.key);
      }
      return sent;
    },
    reactToMessage: react
  };
}
