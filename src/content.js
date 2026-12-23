export const email = "dipeshjoshi015@gmail.com";
export const profiles = [
  ["GitHub", "https://github.com/Dipesh-J"],
  ["LinkedIn", "https://www.linkedin.com/in/dipesh-joshi-341750130/"],
  ["LeetCode", "https://leetcode.com/u/Dipeshjoshi015/"],
  ["X", "https://x.com/Dipesh_Girdan"],
];

// Each of these has a matching job in the machine at the top of the page.
// "flow" is the path the work takes: a logo file, or the name of an icon in Work.jsx.
export const automations = [
  { job: "budget", name: "Google Ads", action: "Change a budget", flow: [["google-ads.svg", "Google Ads"], ["postgresql.svg", "PostgreSQL"], ["approve", "Approval"]], text: "Syncs campaigns, drafts the budget plan, waits for approval." },
  { job: "enquiry", name: "Enquiries", action: "Send an enquiry", flow: [["form", "Website"], ["n8n.svg", "n8n"], ["crm", "CRM"], ["whatsapp.svg", "WhatsApp"]], text: "From the website to a WhatsApp reply. Failed runs raise an alert." },
  { job: "invoices", name: "Coworking bookings", action: "Raise an invoice", flow: [["schedule", "Schedule"], ["invoice", "Invoice"], ["razorpay.svg", "Razorpay"]], text: "Invoices, monthly credits and offboarding, all on a schedule." },
];

export const dronaNumbers = [
  { total: 2, gone: 0, value: "2x", text: "faster development with AI-generated workflows, webhooks and schedules" },
  { total: 10, gone: 9, value: "90%", text: "less manual setup with Supabase, HubSpot and Google Sheets" },
  { total: 70, gone: 0, value: "70+", text: "internal tools and proofs of concept for CleverTap" },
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
