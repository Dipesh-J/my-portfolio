import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, X } from "lucide-react";
import emailjs from "emailjs-com";
import { email, profiles } from "../../content";
import { Resume } from "../UI";
import "./contact.css";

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
        <Mail aria-hidden="true" />Write a message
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
            <h3 id="contact-title">Write a message</h3>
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
              {sending ? "Sending…" : "Send message"}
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
      <div className="wrap">
        <h2>Let’s talk</h2>
        <p className="contact-lead">I’m happy to walk you through any of this work. Email is the quickest way to reach me.</p>
        <a className="contact-address" href={`mailto:${email}`}><span ref={address}>{email}</span></a>
        <div className="actions">
          <ContactForm />
          <button className="key" onClick={copyEmail} aria-live="polite">
            {copy === "copied" ? <><Check aria-hidden="true" />Copied</> : <><Copy aria-hidden="true" />Copy email</>}
          </button>
          <Resume className="key" />
        </div>
        {copy === "selected" && <p className="copy-help" role="status">Address selected. Use Copy on your device.</p>}
        <div className="contact-links">
          {profiles.map(([name, url]) => <a key={url} href={url}>{name}</a>)}
        </div>
      </div>
    </footer>
  );
}
