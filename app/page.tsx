"use client";

import { useState } from "react";
import { actions, initial, loopsExample, signoff, useDraft } from "./draft";
import { Copy } from "./copy";
import { Icon, Logo } from "./icons";
import "./welcome.css";

const stepPrompt = "What should they do first?";
const fields = [
  { name: "firstName", label: "First name", maxLength: 38 },
  { name: "workspace", label: "Workspace", maxLength: 48 },
] as const;

function ExampleCode({ snippet }: { snippet: string }) {
  function highlight(line: string) {
    const tokens = line.split(
      /("(?:[^"\\]|\\.)*"|\b(?:import|from|const|new|await|false)\b|\b\w+(?=: ))/g,
    );
    return tokens.map((token, i) => {
      if (i % 2 === 0) return token;
      const color = token.startsWith('"')
        ? "literal"
        : tokens[i + 1].startsWith(":")
          ? "property"
          : "keyword";
      return (
        <span key={i} className={color}>
          {token}
        </span>
      );
    });
  }
  return (
    <div className="source">
      <div className="code-caption">
        TypeScript
        <span>Server side</span>
      </div>
      <pre tabIndex={0} aria-label="Server-side Loops example">
        <code>
          {snippet.split("\n").map((line, i) => (
            <span className="code-line" key={i}>
              {highlight(line)}
            </span>
          ))}
        </code>
      </pre>
      <p>Run on the server. Replace the example email and button URL before sending.</p>
    </div>
  );
}

function PreviewAction({ label, url }: { label: string; url: string }) {
  const [inspect, setInspect] = useState(false);
  return (
    <div
      className="destination"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInspect(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.querySelector("button")?.focus();
          setInspect(false);
        }
      }}
    >
      <button
        className="mail-action"
        aria-label={label + " · Preview button link"}
        aria-expanded={inspect}
        onClick={() => setInspect(!inspect)}
      >
        {label}
      </button>
      <div className="signoff">
        {inspect ? (
          <code className="address" role="status" aria-label="Example link" tabIndex={0}>
            {url}
          </code>
        ) : (
          <p className="signature">{signoff}</p>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const { details, setDetails, code, setCode, data, title, recipient } = useDraft();
  const [replay, setReplay] = useState(0);
  const { subject, firstName, workspace, nextStep, buttonLabel, buttonUrl } = data;
  const copyText = code
    ? loopsExample(data)
    : [
        `Subject: ${subject}`,
        `Hi ${firstName},`,
        `${workspace} is ready. ${nextStep}`,
        `${buttonLabel}\n${buttonUrl}`,
        signoff,
      ].join("\n\n");

  return (
    <main className="welcome">
      <section className="personalize">
        <h1>Build a welcome email</h1>
        <p>Change the signup details to see how Loops personalizes a new user’s first email.</p>
        <div className="signup-fields">
          {fields.map(({ name, label, maxLength }) => (
            <label key={name}>
              {label}
              <input
                name={name}
                value={details[name]}
                maxLength={maxLength}
                autoComplete="off"
                placeholder={label}
                onChange={(event) => setDetails({ ...details, [name]: event.target.value })}
              />
            </label>
          ))}
        </div>
        <label className="mobile-step">
          {stepPrompt}
          <select
            value={details.step}
            onChange={(e) => setDetails({ ...details, step: Number(e.target.value) })}
          >
            {actions.map(({ label }, index) => (
              <option key={label} value={index}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>{stepPrompt}</legend>
          {actions.map(({ label, icon }, index) => (
            <label key={label}>
              <Icon name={icon} size={18} />
              {label}
              <input
                type="radio"
                name="action"
                checked={details.step === index}
                onChange={() => setDetails({ ...details, step: index })}
              />
            </label>
          ))}
        </fieldset>
        <div className="builder-tools">
          <Copy
            className="copy-content"
            value={copyText}
            label={code ? "Copy code" : "Copy email"}
          />
          <button className="reset-email" onClick={() => setDetails(initial)}>
            <Icon name="restart" size={15} />
            Reset
          </button>
        </div>
      </section>
      <section className="output" aria-label="Welcome email">
        <div className="output-bar">
          <button aria-pressed={!code} onClick={() => setCode(false)}>
            <Icon name="mail" />
            Preview
          </button>
          <button aria-pressed={code} onClick={() => setCode(true)}>
            <Icon name="code" />
            Loops code
          </button>
          {!code && (
            <button className="replay" onClick={() => setReplay(replay + 1)}>
              <Icon name="play" size={14} />
              Replay
            </button>
          )}
        </div>
        <div className="output-body">
          {code && <ExampleCode snippet={copyText} />}
          <article className="letter" key={replay} aria-hidden={code} inert={code}>
            <div className="envelope">
              <div className="mail-subject">
                Welcome to <span className="personal-workspace">{title}</span>
              </div>
              <div className="mail-sender">
                <Logo size={17} />
                Project Desk
                <span>
                  to <span className="personal-name">{recipient || "me"}</span>
                </span>
              </div>
            </div>
            <div className="landscape" />
            <div className="letter-content">
              <h2>
                Hi <span className="personal-name">{firstName}</span>,
              </h2>
              <div className="instructions">
                <p>
                  <span className="personal-workspace">{workspace}</span> is ready. {nextStep}
                </p>
                <PreviewAction label={buttonLabel} url={buttonUrl} />
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
