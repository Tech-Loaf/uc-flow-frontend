import { env } from "@/env";

/**
 * UC-Flow Frontend Prototype Mode.
 *
 * Defaults to `true` when no live DeerFlow backend URL is configured so the
 * entire UC-Flow workspace (streaming research runs, parallel sub-agents,
 * sandbox deliverables, local vLLM settings, and Agents & Skills Builder)
 * works interactively as a frontend-only prototype with localStorage persistence.
 *
 * Set `NEXT_PUBLIC_BACKEND_BASE_URL` or `NEXT_PUBLIC_STATIC_WEBSITE_ONLY="true"`
 * to switch to a live DeerFlow 2.0 Gateway or static read-only mode.
 */
export function isUCPrototypeMode(): boolean {
  if (env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY === "true") {
    return false;
  }
  if (env.NEXT_PUBLIC_BACKEND_BASE_URL || env.NEXT_PUBLIC_LANGGRAPH_BASE_URL) {
    return false;
  }
  return true;
}
