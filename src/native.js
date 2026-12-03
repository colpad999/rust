let native;

try {
  // The addon is optional during development and on unsupported platforms.
  native = await import("../native/colpad_rust_bot.node");
} catch {
  native = null;
}

export const nativeAvailable = Boolean(native);

export function nativeHealth() {
  return native?.healthCheck?.() ?? {
    available: false,
    engine: "javascript-fallback"
  };
}
