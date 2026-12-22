import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import emailjs from "emailjs-com";
import { email, profiles } from "../content";
import { Extra, later, Resume } from "./UI";
import "./contact.css";

const Pit = later(() => import("../machine/Pit"));

function ContactForm({ onSent }) {
  const [status, setStatus] = useState("");
  const sending = status === "sending";

  async function send(e) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    setStatus("sending");
    try {
      await emailjs.sendForm("service_jf217h8", "template_s8tacwc", form, "mCukfsq6m8JM74A6F");
      setStatus("sent");
      form.reset();
      onSent();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={send} onChange={() => !sending && setStatus("")} aria-label="Send a message">
      <label>Name<input type="text" name="name" autoComplete="name" required maxLength={100} readOnly={sending} /></label>
      <label>Email<input type="email" name="email" autoComplete="email" required readOnly={sending} /></label>
      <label className="wide">Message<textarea name="message" required rows="4" maxLength={4000} readOnly={sending} /></label>
      <button className="key blue" type="submit" disabled={sending}>{sending ? "Sending" : "Send message"}</button>
      <p role="status">
        {status === "sent" && "Thanks, your message was sent."}
        {status === "error" && <>That didn’t send. <a href={`mailto:${email}`}>Email me instead.</a></>}
      </p>
    </form>
  );
}

export default function Contact() {
  const [copy, setCopy] = useState("");
  const [near, setNear] = useState(false);
  const section = useRef(null), address = useRef(null), timer = useRef(null), pit = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: "500px" });
    watch.observe(section.current);
    return () => watch.disconnect();
  }, []);

  async function copyEmail() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setCopy("copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCopy("selected");
    }
    timer.current = setTimeout(() => setCopy(""), 3500);
  }

  return (
    <footer className="contact" id="contact" ref={section}>
      <div className="wrap">
        <div className="contact-main">
          <h2>What does your team still do by hand?</h2>
          <p>I’m happy to talk about it, or to walk you through any of this work. Email is the quickest way to reach me.</p>
          <a className="address" href={`mailto:${email}`}><span ref={address}>{email}</span></a>
          <div className="contact-actions">
            <button className="key" onClick={copyEmail} aria-live="polite">
              {copy === "copied" ? <><Check aria-hidden="true" />Copied</> : <><Copy aria-hidden="true" />Copy email</>}
            </button>
            <Resume className="key line" />
          </div>
          {copy === "selected" && <p className="copy-help" role="status">Address selected. Use Copy on your device.</p>}
          <ul className="profiles">
            {profiles.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}
          </ul>
        </div>
        <ContactForm onSent={() => pit.current?.pour()} />
      </div>
      {near && <Extra><Pit host={section} api={pit} /></Extra>}
    </footer>
  );
}
