export const email = "dipeshjoshi015@gmail.com";
export const profiles = [
  ["GitHub", "https://github.com/Dipesh-J"],
  ["LinkedIn", "https://www.linkedin.com/in/dipesh-joshi-341750130/"],
  ["LeetCode", "https://leetcode.com/u/Dipeshjoshi015/"],
  ["X", "https://x.com/Dipesh_Girdan"],
];

export const experience = [
  {
    company: "away.center", logo: "away.svg",
    title: "Full Stack Developer", dates: "Mar 2026 to now",
    points: [
      "Architected awayHeroOS, the internal platform where teams handle HR, goals, WhatsApp conversations and proposals. It has more than 12 apps behind one set of access rules.",
      "Built a Google Ads service that syncs campaign data, drafts budget plans, and has approvals and a change log built in.",
      "Automated the path from a website enquiry to a CRM record and a WhatsApp reply.",
      "Work on the coworking booking platform, including invoicing, monthly credits and member offboarding.",
    ],
  },
  {
    company: "DronaHQ", logo: "dronahq.svg",
    title: "Software Development Engineer", dates: "Jun 2023 to Jan 2026",
    points: [
      "Owned the Veda AI integration across three products. Generating webhooks and schedules from a prompt made building workflows twice as fast.",
      "Built AI agents with CrewAI that cut the setup people had to do by 35%.",
      "Connected Google Sheets, HubSpot and Supabase, which removed 90% of manual setup time.",
      "Added undo and redo that could step back through many changes.",
    ],
  },
  {
    company: "FunctionUp", logo: "fst.png",
    title: "Backend Developer Trainee", dates: "Sep 2022 to May 2023",
    points: ["Wrote my first backend APIs with Node.js, Express and MongoDB, covering sign-in, pricing rules and file storage."],
  },
];

export const projects = [
  {
    name: "BizCopilot",
    description: "Upload business data and ask about it in plain English. It answers, builds dashboards and shares reports to Slack.",
    stack: "Gemini API, LangGraph, React, Node.js",
    source: "https://github.com/Dipesh-J/chatbot", demo: "https://chatbot-6bn3.onrender.com/",
  },
  {
    name: "repoLingo",
    description: "A GitHub App that translates pull requests and comments into more than 80 languages without breaking the code blocks.",
    stack: "TypeScript, Express, React, Google Cloud Run",
    source: "https://github.com/Dipesh-J/repoLingo", demo: "https://repo-lingo-client.vercel.app/",
  },
  {
    name: "Sales analytics",
    description: "Turns a sales spreadsheet into charts you can filter by date, brand and region, then open up for detail.",
    stack: "Python, FastAPI, PostgreSQL, React",
    source: "https://github.com/Dipesh-J/sales-dashboard", demo: "https://sales-dashboard-hazel-sigma.vercel.app",
  },
  {
    name: "mediLingo",
    description: "Explains medical reports in plain words and translates them. It won a lingo.dev community hackathon.",
    stack: "Next.js, lingo.dev",
    demo: "https://lingo-dev-new-compiler-next16-gules.vercel.app/",
  },
];

export const skills = [
  ["Languages", "JavaScript, TypeScript, Python, SQL, C#"],
  ["Web", "React, Next.js, Node.js, Express, FastAPI"],
  ["AI and automation", "Gemini API, CrewAI, LangGraph, MCP, n8n"],
  ["Data", "PostgreSQL, MongoDB, MySQL, Redis"],
  ["Cloud", "Google Cloud Run, AWS EC2 and S3, Docker, GitHub Actions"],
];
