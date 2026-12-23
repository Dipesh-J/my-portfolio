import { Component, lazy, Suspense } from "react";
import { Download } from "lucide-react";
import resume from "../assets/Dipesh-Joshi-Resume.pdf";

export function Logo({ id, alt }) {
  return <img className="logo" src={`${process.env.PUBLIC_URL}/logos/${id}`} alt={alt} aria-hidden={alt === "" || undefined} draggable="false" />;
}

export function Resume({ className, short }) {
  return <a className={className} href={resume} download="Dipesh-Joshi-Resume.pdf" aria-label="Download resume"><Download size={16} aria-hidden="true" />{short ? "Resume" : "Download resume"}</a>;
}

/** Like React.lazy, but tries a dropped request again before giving up. */
export const later = load => lazy(() => load().catch(() => new Promise(done => setTimeout(done, 900)).then(load)));

/** Extras load on their own. If one breaks, the rest of the page carries on without it. */
export class Extra extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.instead || null : <Suspense fallback={this.props.instead || null}>{this.props.children}</Suspense>; }
}
