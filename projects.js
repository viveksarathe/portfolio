export const projects = {
  krikbuzz: {
    meta: "FLAGSHIP / INDIA AI OPEN / SOLO BUILD",
    title: "Krikbuzz Live",
    summary: "A simulated T20 match centre with real-time scores, predictions, leaderboards and AI answers grounded in committed ball data.",
    detail: "Each ball and its outbox event commit together. Redis broadcasts updates, and a sequence cursor fills gaps from PostgreSQL after reconnects. A documented local test delivered 1,500 events to 50 clients without misses or duplicates (28 ms p95).",
    stack: ["React", "Node.js", "PostgreSQL", "Redis", "WebSocket", "Sarvam AI"],
    links: [["Live app", "https://krikbuzz.com/"], ["Technical walkthrough", "https://github.com/viveksarathe/krikbuzz-live/blob/main/docs/DEMO.md"], ["Source", "https://github.com/viveksarathe/krikbuzz-live"]],
  },
  cp: {
    meta: "COMPETITIVE PROGRAMMING / MULTIPLAYER",
    title: "CP Puzzles",
    summary: "A mobile-first game with 55 reviewed algorithmic puzzles, topic practice and timed head-to-head challenges.",
    detail: "Both players receive the same versioned puzzle pack. Spring Boot grades answers and PostgreSQL match-row locks protect retries, deadlines and final results.",
    stack: ["React", "TypeScript", "Java", "Spring Boot", "PostgreSQL"],
    links: [["Play CP Puzzles", "https://cp-puzzles.vercel.app/"], ["Source", "https://github.com/viveksarathe/CP-Puzzle.com"]],
  },
  sahuji: {
    meta: "E-COMMERCE / SOLE DEVELOPER",
    title: "Sahuji Papad",
    summary:
      "I built and deployed a storefront for a family food business, including product browsing, checkout, order tracking, and a role-protected admin dashboard.",
    detail:
      "The server checks each captured payment against its stored Razorpay order. A signed webhook confirms payment even if the customer closes checkout.",
    stack: ["React", "Express", "MongoDB", "Razorpay"],
    links: [
      ["Live storefront", "https://sahujipapad.com/"],
      ["Payment PR", "https://github.com/viveksarathe/sahujipapad/pull/2"],
      ["Source code", "https://github.com/viveksarathe/sahujipapad"],
    ],
  },
  devforge: {
    meta: "BACKEND RELIABILITY / HACKATHON TEAM PROJECT",
    title: "DevForge Recovery Console",
    summary:
      "I co-built a recovery demo for a system that rotates access keys and revokes compromised devices.",
    detail:
      "The demo interrupts key rotation before and after the database commits, then restarts the worker to check which key version survives and whether revoked devices stay blocked.",
    stack: ["Python", "Crash recovery", "Key rotation"],
    links: [
      [
        "Recovery walkthrough",
        "https://github.com/viveksarathe/devforge-key-identity-guard#two-minute-recovery-demo",
      ],
      [
        "Source code",
        "https://github.com/viveksarathe/devforge-key-identity-guard",
      ],
    ],
  },
  trekking: {
    meta: "FULL STACK / IIT MADRAS COURSE PROJECT",
    title: "Trekking Management",
    summary:
      "I built Vue screens and Flask APIs for trek reservations, staff assignments, and admin approvals.",
    detail:
      "A SQLite write transaction prevents two bookings from claiming the final spot, and a unique index blocks duplicate reservations. Celery handles CSV exports, reminders, and activity reports.",
    stack: ["Vue", "Flask", "SQLite", "Redis", "Celery"],
    links: [],
  },
  orchestrator: {
    meta: "APPLIED AI / TEAM PROTOTYPE",
    title: "YAML Multi-Agent Engine",
    summary:
      "I contributed to a prototype that runs sequential, parallel, and hierarchical AI workflows from YAML files.",
    detail:
      "A central controller hands each agent’s output to the next step, routes tool calls, and stores context in ChromaDB for use across runs.",
    stack: ["Python", "YAML", "ChromaDB", "MCP"],
    links: [
      [
        "Source code",
        "https://github.com/viveksarathe/YAML-based-Multi-Agent-AI-orchestrator-Engine",
      ],
    ],
  },
};
