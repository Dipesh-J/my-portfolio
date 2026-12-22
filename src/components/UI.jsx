import { Download } from "lucide-react";
import resume from "../assets/Dipesh-Joshi-Resume.pdf";

export function Logo({ id, alt }) {
  return <img className="logo" src={`${process.env.PUBLIC_URL}/logos/${id}`} alt={alt} aria-hidden={alt === "" || undefined} draggable="false" />;
}

export function Resume({ className }) {
  return <a className={className} href={resume} download="Dipesh-Joshi-Resume.pdf"><Download size={16} aria-hidden="true" />Download resume</a>;
}
