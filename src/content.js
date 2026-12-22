export const email = "dipeshjoshi015@gmail.com";
export const profiles = [
  ["GitHub", "https://github.com/Dipesh-J"],
  ["LinkedIn", "https://www.linkedin.com/in/dipesh-joshi-341750130/"],
  ["LeetCode", "https://leetcode.com/u/Dipeshjoshi015/"],
  ["X", "https://x.com/Dipesh_Girdan"],
];

// Each of these has a matching job in the machine at the top of the page.
export const automations = [
  { job: "budget", name: "Google Ads service", action: "Run an ad budget", text: "Written in TypeScript on the Google Ads API. It syncs campaign data to PostgreSQL, feeds a dashboard and drafts budget plans, with approvals and a change log built in." },
  { job: "enquiry", name: "Enquiry follow-up", action: "Send an enquiry", text: "An n8n flow takes each website enquiry into the CRM and sends a WhatsApp follow-up. If a run fails, the team gets an email." },
  { job: "invoices", name: "Coworking bookings", action: "Run the month", text: "Features for the booking platform, built with Next.js, PostgreSQL and Razorpay. Invoicing, monthly credits and member offboarding run on a schedule." },
];

export const dronaNumbers = [
  { total: 10, gone: 9, value: "90%", text: "less manual setup, after I connected Google Sheets, HubSpot and Supabase" },
  { total: 20, gone: 7, value: "35%", text: "less for people to configure, with AI agents I built in CrewAI" },
  { total: 2, gone: 0, value: "2x", text: "faster workflow building, once webhooks and schedules came from a prompt" },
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
  ["Google", "Google Ads API, Google Sheets, Google OAuth, Cloud Run, Artifact Registry"],
  ["Languages", "JavaScript, TypeScript, Python, SQL, C#"],
  ["Web", "React, Next.js, Node.js, Express, FastAPI"],
  ["AI and automation", "Gemini API, CrewAI, LangGraph, MCP, tool calling, n8n"],
  ["Data", "PostgreSQL, MongoDB, MySQL, Redis"],
  ["Cloud", "AWS EC2 and S3, Docker, GitHub Actions"],
];
