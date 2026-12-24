import type { ConnectionApiKey } from "./useConnectionTargetsFeature.d";

export const mockApiKeys: ConnectionApiKey[] = [
  { name: "AI_GATEWAY_API_KEY", label: "AI Gateway API Key", configured: true },
  { name: "OPENAI_API_KEY", label: "OpenAI API Key", configured: false },
  { name: "ANTHROPIC_API_KEY", label: "Anthropic API Key", configured: false },
  { name: "GEMINI_API_KEY", label: "Gemini API Key", configured: false },
];

export const mockEmulators = ["waypoint-dev", "waypoint-review"];
