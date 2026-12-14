import { Download } from "lucide-react";
import resume from "../assets/Dipesh-Joshi-Resume.pdf";

export function Logo({ id, alt }) {
  return <img className="logo" src={window.__portfolioLogos?.[id] || `${process.env.PUBLIC_URL}/logos/${id}`} alt={alt} aria-hidden={alt === "" || undefined} draggable="false" />;
}

export function Resume() {
  return <a className="resume" href={resume} download="Dipesh-Joshi-Resume.pdf"><Download size={15} aria-hidden="true" />Resume</a>;
}

export function SectionTitle({ title }) {
  return <h2 className="section-title">{title}</h2>;
}
