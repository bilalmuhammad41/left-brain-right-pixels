"use client";

import { useEffect, useRef, useState } from "react";
import { interestOptions } from "@/constants/blog";
import { CONTACT_EMAIL } from "@/constants/profile";
import Button from "@/components/Button/Button";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import { MAX_ATTACHMENT_BYTES, sendContactRequest } from "@/lib/contact";
import { refreshScroll } from "@/lib/gsap";
import { contactJsonLd } from "@/lib/seo";
import "./ContactView.css";
import "./views.css";

export default function ContactView() {
  const [interests, setInterests] = useState([]);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);
  // idle | sending | sent | error | file-too-large
  const [status, setStatus] = useState("idle");
  const sending = status === "sending";

  // The status message changes the form height.
  const previousStatus = useRef(status);
  useEffect(() => {
    if (previousStatus.current === status) return;
    previousStatus.current = status;
    refreshScroll();
  }, [status]);

  const toggleInterest = (option) => {
    setInterests((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const handleFileChange = (event) => {
    setFileName(event.target.files?.[0]?.name ?? "");
    if (status === "file-too-large") setStatus("idle");
  };

  const removeFile = () => {
    fileInputRef.current.value = "";
    setFileName("");
    if (status === "file-too-large") setStatus("idle");
    fileInputRef.current.focus({ preventScroll: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("attachment");

    if (file?.size > MAX_ATTACHMENT_BYTES) {
      setStatus("file-too-large");
      return;
    }
    if (file?.name) {
      // Also sent as text, so a dropped upload is still noticeable in the email.
      data.set("attachment_name", file.name);
    } else {
      data.delete("attachment");
    }
    data.set("interests", interests.join(", ") || "Not specified");
    data.set("_subject", `Project request from ${data.get("name")}`);
    data.set("_template", "table");

    setStatus("sending");
    try {
      await sendContactRequest(data);
      form.reset();
      setInterests([]);
      setFileName("");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="view-page">
      <JsonLd data={contactJsonLd()} />
      <section className="contact section-container">
        <div className="page-header contact-intro">
          <PageTitle
            title="HEY! LET'S WORK TOGETHER"
            variant="display-xl"
            weight="bold"
            className="contact-headline"
          />
        </div>

        <form className="contact-form page-enter-fade" onSubmit={handleSubmit}>
          <input
            type="text"
            name="_honey"
            className="contact-honey"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <fieldset className="contact-fieldset">
            <legend className="contact-legend">I&apos;m interested in...</legend>
            <div className="contact-chips">
              {interestOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={interests.includes(option)}
                  className={`contact-chip ${interests.includes(option) ? "contact-chip--active" : ""}`}
                  onClick={() => toggleInterest(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="contact-fields">
            <label className="contact-label">
              Your name
              <input
                className="contact-input"
                type="text"
                name="name"
                required
                autoComplete="name"
              />
            </label>

            <label className="contact-label">
              Email
              <input
                className="contact-input"
                type="email"
                name="email"
                required
                autoComplete="email"
              />
            </label>

            <label className="contact-label">
              Tell me about your project
              <textarea
                className="contact-input contact-textarea"
                name="message"
                rows={5}
                required
              />
            </label>

            <label className="contact-label">
              Project budget (USD)
              <input
                className="contact-input"
                type="text"
                name="budget"
                inputMode="numeric"
                placeholder="e.g. 5000"
              />
            </label>

            <div className="contact-file">
              <label className="contact-file-label">
                <span>Add attachment</span>
                <input
                  type="file"
                  name="attachment"
                  className="contact-file-input"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
              </label>
              {fileName ? (
                <div className="contact-file-chosen">
                  <span className="contact-file-name">{fileName}</span>
                  <button
                    type="button"
                    className="contact-file-remove"
                    aria-label={`Remove ${fileName}`}
                    disabled={sending}
                    onClick={removeFile}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <span className="contact-file-empty">No file chosen</span>
              )}
            </div>
          </div>

          <Button type="submit" className="contact-submit" disabled={sending}>
            {sending ? "Sending..." : "Send request"}
          </Button>

          <div className="contact-status" role="status">
            {status === "sent" && (
              <p>
                Thanks, your message is on its way. I&apos;ll get back to you soon.
              </p>
            )}
            {status === "file-too-large" && (
              <p>That file is over 10 MB. Please attach a smaller one or share a link instead.</p>
            )}
            {status === "error" && (
              <p>Your message couldn&apos;t be sent. Please try again, or email me directly.</p>
            )}
          </div>

          <p className="contact-direct">
            Prefer email? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </form>
      </section>
    </div>
  );
}
