export const email = "dipeshjoshi015@gmail.com";
const xHandle = "Dipesh_Girdan";
export const profiles = [
  ["GitHub", "https://github.com/Dipesh-J"],
  ["LinkedIn", "https://www.linkedin.com/in/dipesh-joshi-341750130/"],
  ["LeetCode", "https://leetcode.com/Dipeshjoshi015/"],
  ["X", `https://x.com/${xHandle}`, `@${xHandle}`],
];

export const experience = [
  {
    company: "away.center", logo: "away.svg",
    title: "Full Stack Developer", dates: "Mar 2026 – Present",
    description: "I build payment and invoicing flows with Next.js, Express and PostgreSQL. I also designed the access rules shared by 12+ modules, so each team sees the tools and data it needs.",
  },
  {
    company: "DronaHQ", logo: "dronahq.svg",
    title: "Software Development Engineer", dates: "Jun 2023 – Jan 2026",
    description: "I built undo and redo, AI agents and workflows triggered by webhooks or schedules. My database, CRM and spreadsheet integrations cut manual setup time by 90%.",
  },
  {
    company: "FunctionUp", logo: "fst.png",
    title: "Backend Developer Trainee", dates: "Sep 2022 – May 2023",
    description: "I wrote my first backend services with Node.js, Express and MongoDB. I worked on authentication, file uploads, pricing rules and discounts.",
  },
];

// Keep draft quotes separate from verified recommendations.
export const sampleTestimonials = [
  { role: "Engineering manager", quote: "When we reviewed the new permissions, Dipesh walked us through what three different teammates would actually see. That’s how we caught a gap in the design before it shipped." },
  { role: "Fellow engineer", quote: "I was stuck on a bug I couldn’t reproduce. Dipesh sat down with me, trimmed the problem to a few lines and left me with a test I could run again." },
  { role: "Product designer", quote: "My favorite part of working with Dipesh was trying the rough version together. He’d bring a working interaction to the conversation and ask, ‘Does that feel right?’" },
];

export const stack = [
  ["Backend", [
    ["Node.js", "I started with REST APIs and later worked on self-hosted services. For automation, I keep slow tasks out of the request handler so the next request can run while the first one waits."],
    ["Express", "I separate authentication, validation and the handler for each route. That lets a shared access rule apply across a whole group of endpoints."],
    ["JWT", "I used signed tokens for authenticated requests. Once the service verifies a token, it checks the user’s permissions for the specific resource."],
    ["OAuth 2.0", "For third-party access, scopes limit what an integration can read or write. Handling expired access and revoked permissions is part of the connection flow."],
    ["REST APIs", "I’ve built APIs for users, orders and pricing. A consistent error format gives the interface enough information to explain what went wrong."],
  ]],
  ["Frontend", [
    ["React", "In the pixel editor, each brush stroke updates the canvas as you drag. React saves a single edit when you lift your pointer, so one Undo removes the whole stroke."],
    ["Next.js", "I’ve worked with Next.js 15 in a monorepo where multiple apps share components and access rules, backed by an Express service."],
    ["HTML", "A button, a link and an input already come with useful keyboard and screen reader behavior. I start with those building blocks."],
    ["CSS", "I use Grid to keep the chessboard square at any screen size. On a phone, the controls move below the board so the pieces stay easy to pick up."],
  ]],
  ["Languages", [
    ["JavaScript", "I use JavaScript across the stack. Here, a Web Worker runs Pawn’s chess model in the browser so the board stays responsive while it thinks."],
    ["TypeScript", "I model the different states of a request as a union so the interface knows when data is available and when it still needs to wait."],
    ["Python", "I use Python for automation and AI workflows. Small functions with clear inputs work well as tools an agent can call."],
    ["SQL", "I use joins to bring related records together and transactions to keep a group of changes consistent if one of the writes fails."],
    ["C#", "I’ve also worked with C#. Its type system gives me a way to describe exactly what a method accepts and what it returns."],
  ]],
  ["Data", [
    ["PostgreSQL", "Payments, wallet credits and invoices are closely related. A transaction lets a balance update and its ledger entry succeed or fail together."],
    ["MongoDB", "I modelled users, content and orders as documents. How often fields change and how they’re read together helps me decide what to embed."],
    ["MySQL", "For relational queries, I check the execution plan to see how many rows a lookup reads and whether an index would help."],
    ["Redis", "I’ve used Redis to cache repeated lookups. The tricky part is deciding how long a value stays useful and when a write should invalidate it."],
  ]],
  ["Cloud & AI", [
    ["AWS S3", "I used S3 for file uploads and stored a reference to the object alongside the rest of the record in the database."],
    ["AWS EC2", "I use EC2 to run services on virtual machines, with application configuration kept separate from the code."],
    ["Docker", "Containers package runtime dependencies with a service. That helps keep local and self-hosted environments consistent."],
    ["CrewAI", "I built agents with structured prompts in YAML and Markdown. Tool calls turned a request into actions with defined inputs and outputs."],
    ["Webhooks", "I built workflows that could run on an incoming event or on a schedule. A repeated event should never accidentally perform the same action twice."],
  ]],
  ["Workflow", [
    ["Git", "I use small commits to keep a change easy to review and to make it easier to find the edit that introduced a regression."],
    ["Postman", "I test API routes with valid requests, missing fields and expired credentials before connecting them to an interface."],
    ["Cursor", "I use Cursor to follow references across a codebase and understand how a change in a shared module affects its callers."],
    ["Claude Code", "I use Claude Code for focused edits and test ideas. I review the diff and check the behavior before keeping a change."],
    ["OpenCode", "I use OpenCode in the terminal to explore unfamiliar code paths alongside the commands I use to run the project."],
  ]],
];
