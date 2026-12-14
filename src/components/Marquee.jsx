import { Logo } from "./UI";
import "./marquee.css";

function Companies({ duplicate = false }) {
  return (
    <div className="brand-row" aria-hidden={duplicate}>
      <span className="brand-apple"><Logo id="apple.svg" alt="" />Apple</span>
      <span className="brand-google">
        <Logo id="google-icon.svg" alt="" />
        <Logo id="google.svg" alt="Google" />
      </span>
      <Logo id="microsoft.svg" alt="Microsoft" />
      <Logo id="openai.svg" alt="OpenAI" />
      <span className="brand-github">
        <Logo id="github-icon.svg" alt="" />
        <Logo id="github.svg" alt="GitHub" />
      </span>
      <Logo id="slack.svg" alt="Slack" />
      <Logo id="spotify.svg" alt="Spotify" />
    </div>
  );
}

export default function Marquee() {
  return (
    <section className="marquee" aria-label="A little joke">
      <h2>Trusted by people who trust</h2>
      <div className="brand-strip">
        <div className="brand-loop">
          <Companies />
          <Companies duplicate />
        </div>
      </div>
      <p>Did that make you laugh? Me too. We’ve got something in common.</p>
    </section>
  );
}
