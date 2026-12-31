export const appTitle = "live-browser-environment";

export type BootState = "idle" | "booting" | "ready" | "exited" | "error";

export function bootStatusLabel(state: BootState): string {
  switch (state) {
    case "idle":
      return "Idle";
    case "booting":
      return "Booting\u2026";
    case "ready":
      return "Ready";
    case "exited":
      return "Exited";
    case "error":
      return "Error";
  }
}
