import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects } from "../content";
import "./projects.css";

const Choice = ({ label, options, value, onChange }) => (
  <div className="choice" role="group" aria-label={label}>
    {options.map(o => <button key={o} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
  </div>
);

const questions = {
  "Which branch sold the most?": { answer: "Koramangala, with ₹4.2 lakh. That’s more than Indiranagar and HSR together.", bars: [["Koramangala", 42], ["Indiranagar", 21], ["HSR", 17], ["Whitefield", 11]] },
  "What sells on weekends?": { answer: "Day passes. They make up about half of weekend sales.", bars: [["Day passes", 48], ["Meeting rooms", 27], ["Event space", 18], ["Desks", 7]] },
};
function BizCopilot() {
  const [q, setQ] = useState(Object.keys(questions)[0]);
  const { answer, bars } = questions[q];
  return (
    <div className="mini biz">
      <Choice label="Ask a question" options={Object.keys(questions)} value={q} onChange={setQ} />
      <div aria-live="polite"><p className="answer" key={q}>{answer}</p></div>
      <div className="bars" aria-hidden="true">
        {bars.map(([name, v], i) => <div key={i}><span>{name}</span><i style={{ "--v": v / 48 }} /></div>)}
      </div>
    </div>
  );
}

const code = <code>maxRetries</code>;
const comments = {
  English: ["en", <>This retries forever if the server is down. Can we stop after {code}?</>],
  "हिन्दी": ["hi", <>सर्वर बंद होने पर यह हमेशा दोबारा कोशिश करता रहेगा। क्या हम {code} के बाद रुक सकते हैं?</>],
  "Español": ["es", <>Esto reintenta sin parar si el servidor está caído. ¿Podemos parar después de {code}?</>],
  "日本語": ["ja", <>サーバーが落ちていると、無限に再試行します。{code} 回で止められますか？</>],
};
function RepoLingo() {
  const [lang, setLang] = useState("English");
  return (
    <div className="mini repo">
      <Choice label="Translate the comment" options={Object.keys(comments)} value={lang} onChange={setLang} />
      <div className="comment" aria-live="polite">
        <p><b>reviewer</b> commented on <b>retry.ts</b></p>
        <pre>{"while (!sent) await retry(message);"}</pre>
        <blockquote key={lang} lang={comments[lang][0]}>{comments[lang][1]}</blockquote>
      </div>
    </div>
  );
}

const sales = { All: [30, 38, 35, 46, 52, 49, 61, 70], North: [12, 13, 15, 14, 18, 17, 19, 22], South: [10, 15, 11, 20, 21, 20, 28, 33], West: [8, 10, 9, 12, 13, 12, 14, 15] };
function Sales() {
  const [region, setRegion] = useState("All");
  const values = sales[region];
  return (
    <div className="mini sales">
      <Choice label="Filter by region" options={Object.keys(sales)} value={region} onChange={setRegion} />
      <div className="columns" role="img" aria-label={`Sales by month for ${region}: ${values.join(", ")} thousand rupees`}>
        {values.map((v, i) => <div key={i}><b>{v}k</b><i style={{ "--v": v / 70 }} /><span>{["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"][i]}</span></div>)}
      </div>
    </div>
  );
}

const report = {
  Report: <><b>Haemoglobin</b> 11.2 g/dL<br /><b>Reference</b> 13.0 to 17.0 g/dL<br /><b>Flag</b> Low</>,
  "Plain words": <>Your haemoglobin is a little low. It carries oxygen around your body, so low levels can leave you tired. Ask your doctor what’s causing it.</>,
  "हिन्दी": <>आपका हीमोग्लोबिन थोड़ा कम है। यह शरीर में ऑक्सीजन पहुँचाता है, इसलिए कमी से थकान हो सकती है। कारण जानने के लिए डॉक्टर से मिलें।</>,
};
function MediLingo() {
  const [view, setView] = useState("Report");
  return (
    <div className="mini medi">
      <Choice label="Explain the report" options={Object.keys(report)} value={view} onChange={setView} />
      <div aria-live="polite"><p key={view} data-raw={view === "Report"} lang={view === "हिन्दी" ? "hi" : undefined}>{report[view]}</p></div>
    </div>
  );
}

const demos = { BizCopilot, repoLingo: RepoLingo, "Sales analytics": Sales, mediLingo: MediLingo };

export default function Projects() {
  return (
    <section className="wrap projects-section" id="projects">
      <div className="head">
        <h2>Side projects</h2>
        <p>Small sketches of what each one does, with made-up data. The real ones are a click away.</p>
      </div>
      <ul className="projects">
        {projects.map(p => {
          const Demo = demos[p.name];
          return (
            <li key={p.name}>
              <Demo />
              <div className="about-project">
                <h3>{p.name}</h3>
                <div className="links">
                  <a href={p.demo} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`}>Open<ArrowUpRight size={17} aria-hidden="true" /></a>
                  {p.source && <a href={p.source} target="_blank" rel="noreferrer" aria-label={`${p.name} source code`}>Code<ArrowUpRight size={17} aria-hidden="true" /></a>}
                </div>
                <p>{p.description}</p>
                <small>{p.stack}</small>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
