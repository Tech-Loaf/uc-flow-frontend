/**
 * About UC-Flow markdown content. Inlined to avoid raw-loader dependency
 * (Turbopack cannot resolve raw-loader for .md imports).
 */
import { APP_VERSION } from "@/version";

export const aboutMarkdown = `# About UC-Flow (${APP_VERSION})

> **University of the Cordilleras · Research & Innovation SuperAgent Harness**

**UC-Flow** is an internally hosted SuperAgent research platform for **University of the Cordilleras (UC)** faculty, researchers, and students — capable of long-horizon literature reviews, automated academic paper and grant proposal drafting, local \`vLLM\` inference, and isolated sandbox execution.

---

## Core Capabilities

* **Local vLLM Privacy**: Route institutional research workloads to on-premise UC \`vLLM\` GPU nodes alongside external Cloud APIs.
* **No-Code Agents & Skills Studio**: Build, edit, and publish custom college sub-agents and reusable \`SKILL.md\` Markdown workflows.
* **Isolated Sandboxes & Sub-Agents**: Run parallel sub-agents and Python/Bash scripts safely per thread with live telemetry.
* **Direct Deliverable Previews**: Inspect generated Markdown manuscripts, inline PDF briefs, interactive SVG data plots, and sandbox logs side-by-side.

---

## Institutional Links

* **University Portal**: [uc-bcf.edu.ph](https://www.uc-bcf.edu.ph/)
* **Frontend Repository**: [github.com/Tech-Loaf/uc-flow-frontend](https://github.com/Tech-Loaf/uc-flow-frontend)
* **Research Support**: [research@uc-bcf.edu.ph](mailto:research@uc-bcf.edu.ph)

---

## Open-Source Acknowledgments

UC-Flow builds upon the open-source **DeerFlow 2.0** architecture ([bytedance/deer-flow](https://github.com/bytedance/deer-flow)), **LangGraph**, **Next.js**, **Tailwind CSS**, and **Shadcn UI**.
`;
