import { useState } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, Braces, Database, Webhook } from "lucide-react";
import { motion } from "motion/react";
import { stack } from "../content";
import { Logo, SectionTitle } from "./UI";
import "./tools.css";

const tools = stack.flatMap(([group, entries]) =>
  entries.map(([name, note]) => ({ name, group, note }))
);

const icons = {
  "Node.js": "nodejs-icon.svg",
  Express: "express.svg",
  JWT: "jwt-icon.svg",
  "OAuth 2.0": "oauth.svg",
  "REST APIs": Braces,
  React: "react.svg",
  "Next.js": "nextjs-icon.svg",
  HTML: "html-5.svg",
  CSS: "css.svg",
  JavaScript: "javascript.svg",
  TypeScript: "typescript-icon.svg",
  Python: "python.svg",
  SQL: Database,
  "C#": "csharp.svg",
  PostgreSQL: "postgresql.svg",
  MongoDB: "mongodb-icon.svg",
  MySQL: "mysql-icon.svg",
  Redis: "redis.svg",
  "AWS S3": "aws-s3.svg",
  "AWS EC2": "aws-ec2.svg",
  Docker: "docker-icon.svg",
  CrewAI: "crewai.svg",
  Webhooks: Webhook,
  Git: "git-icon.svg",
  Postman: "postman-icon.svg",
  Cursor: "cursor-icon.svg",
  "Claude Code": "claude-code.svg",
  OpenCode: "opencode-icon.svg",
};

function ToolIcon({ name }) {
  const Icon = icons[name];
  return (
    <span className="tool-icon" data-tool={name} aria-hidden="true">
      {typeof Icon === "string" ? <Logo id={Icon} alt="" /> : <Icon strokeWidth={1.8} />}
    </span>
  );
}

const chess = [0, "Play chess"];
const examples = {
  JavaScript: chess,
  CSS: chess,
  React: [1, "Try Pixel Studio"],
};

export default function Tools({ onSelectDemo }) {
  const [selected, select] = useState(0);
  const { name, group } = tools[selected];
  const example = examples[name];

  return (
    <section className="section wrap" id="stack">
      <SectionTitle title="Tools" />
      <div className="tools">
        <div className="groups">
          {stack.map(([category, entries]) => (
            <div className="tool-group" key={category}>
              <h3>{category}</h3>
              <div>
                {entries.map(([label]) => (
                  <button key={label} aria-pressed={label === name}
                    onClick={() => select(tools.findIndex(tool => tool.name === label))}>
                    <ToolIcon name={label} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside className="tool-note">
          <div className="tool-meta micro">
            <span>{group}</span>
            <span>{String(selected + 1).padStart(2, "0")} / {tools.length}</span>
          </div>
          <div className="tool-text" aria-live="polite" aria-atomic="true">
            <motion.div key={name} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              <h3><ToolIcon name={name} />{name}</h3>
              {/* Overlap the notes so the tallest one reserves space at every screen width. */}
              <div className="tool-descriptions">
                {tools.map(tool => (
                  <p key={tool.name} aria-hidden={name !== tool.name}>{tool.note}</p>
                ))}
              </div>
            </motion.div>
          </div>
          <div className="note-controls">
            <button aria-label="Previous tool" onClick={() => select((selected + tools.length - 1) % tools.length)}>
              <ArrowLeft size={17} aria-hidden="true" /><span>Previous</span>
            </button>
            {example && (
              <a href="#lab" onClick={() => onSelectDemo(example[0])}>
                {example[1]}<ArrowDownRight size={16} aria-hidden="true" />
              </a>
            )}
            <button aria-label="Next tool" onClick={() => select((selected + 1) % tools.length)}>
              <span>Next</span><ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
