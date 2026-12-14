import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, Send, X } from "lucide-react";
import emailjs from "emailjs-com";
import { email, profiles } from "../../content";
import { Logo, Resume, SectionTitle } from "../UI";
import "./contact.css";

const logos = { GitHub: "github-icon.svg", LinkedIn: "linkedin-icon.svg", LeetCode: "leetcode.svg", X: "x.svg" };

function ContactForm() {
  const trigger = useRef(null);
  const dialog = useRef(null);
  const name = useRef(null);
  const [status, setStatus] = useState("");
  const sending = status === "sending";

  function open() {
    if (!sending) setStatus("");
    dialog.current.showModal();
    name.current.focus();
  }

  async function send(e) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    setStatus("sending");
    try {
      await emailjs.sendForm("service_jf217h8", "template_s8tacwc", form, "mCukfsq6m8JM74A6F");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button ref={trigger} className="key primary" onClick={open} aria-haspopup="dialog" aria-controls="contact-dialog">
        <Mail aria-hidden="true" />Send email
      </button>
      <dialog
        ref={dialog}
        id="contact-dialog"
        className="contact-dialog"
        aria-labelledby="contact-title"
        onClose={() => trigger.current.focus({ preventScroll: true })}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <form className="contact-form" onSubmit={send} onChange={() => setStatus("")}>
          <div className="contact-heading">
            <h3 id="contact-title">Send email</h3>
            <button type="button" className="contact-close" onClick={() => dialog.current.close()} aria-label="Close form">
              <X size={20} aria-hidden="true" />
            </button>
            <p>To <a href={`mailto:${email}`}>{email}</a></p>
          </div>
          <label>Name<input ref={name} type="text" name="name" autoComplete="name" required maxLength={100} readOnly={sending} /></label>
          <label>Email<input type="email" name="email" autoComplete="email" required readOnly={sending} /></label>
          <label>Message<textarea name="message" required rows="4" maxLength={4000} readOnly={sending} /></label>
          <div className="contact-submit">
            <p role="status">
              {status === "sent" && "Thanks! Your message was sent."}
              {status === "error" && <a href={`mailto:${email}`}>Couldn’t send. Email me directly.</a>}
            </p>
            <button className="key primary" type="submit" disabled={sending}>
              <Send aria-hidden="true" />{sending ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export default function Contact() {
  const [copy, setCopy] = useState("");
  const address = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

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
    <footer id="contact">
      <div className="wrap section">
        <SectionTitle title="Get in touch" />
        <div className="contact-panel">
          <div>
            <a className="contact-address" href={`mailto:${email}`}>
              <span ref={address}>{email}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
            <div className="contact-actions">
              <button className="key" onClick={copyEmail} aria-live="polite">
                {copy === "copied" ? <><Check aria-hidden="true" />Copied</> : <><Copy aria-hidden="true" />Copy email</>}
              </button>
              <ContactForm />
            </div>
            {copy === "selected" && <p className="copy-help" role="status">Address selected. Use Copy on your device.</p>}
          </div>
          <div className="contact-grille" aria-hidden="true" />
        </div>
        <div className="contact-links">
          <div>
            {profiles.map(([name, url, handle]) => (
              <a key={url} href={url}>
                <Logo id={logos[name]} alt={handle ? name : ""} />{handle || name}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
          <Resume />
        </div>
      </div>
    </footer>
  );
}
