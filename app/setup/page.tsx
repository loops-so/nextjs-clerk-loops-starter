"use client";

import { useState } from "react";
import { useDraft, signoff, loopsExample } from "../draft";
import { Icon } from "../icons";
import { Copy } from "../copy";
import "./guide.css";

const templateEnv = `LOOPS_API_KEY=
WELCOME_EMAIL_ID=`;

const workflowEnv = `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SIGNING_SECRET=
DATABASE_URL=
LOOPS_API_KEY=`;

function Environment({ value }: { value: string }) {
  return (
    <div className="env-example">
      <pre>{value}</pre>
      <Copy className="copy-env" label="Copy" value={value} />
    </div>
  );
}

function TemplateSteps() {
  const { data } = useDraft();
  return (
    <ol className="steps">
      <li>
        <h2>Create a transactional email</h2>
        <p>
          In{" "}
          <a href="https://app.loops.so/transactional" target="_blank" rel="noopener">
            Loops
          </a>
          , use the variable picker to add the six fields in the template as text variables.
        </p>
      </li>
      <li>
        <h2>Publish the email</h2>
        <p>
          Save your{" "}
          <a href="https://app.loops.so/settings?page=api" target="_blank" rel="noopener">
            API key
          </a>{" "}
          and the published email’s transactional ID to <code>.env.local</code> on your server.
        </p>
        <Environment value={templateEnv} />
      </li>
      <li>
        <h2>Send after signup</h2>
        <p>
          Use this code in your server’s signup handler. Replace the sample address and button URL
          before testing.
        </p>
        <Copy className="copy-snippet" label="Copy Loops code" value={loopsExample(data)} />
      </li>
    </ol>
  );
}

function WorkflowSteps() {
  return (
    <ol className="steps">
      <li>
        <h2>Verify signups in Clerk</h2>
        <p>
          Require email verification in{" "}
          <a href="https://dashboard.clerk.com/" target="_blank" rel="noopener">
            Clerk
          </a>
          . Point a <code>user.created</code> webhook at <code>/api/webhooks/clerk</code> on your
          HTTPS domain.
        </p>
      </li>
      <li>
        <h2>Connect the starter</h2>
        <p>
          Add your Clerk keys, webhook secret, Postgres URL and Loops API key to{" "}
          <code>.env.local</code>.
        </p>
        <Environment value={workflowEnv} />
        <p>
          Run <code>npm run db:migrate</code> and restart the app.
        </p>
      </li>
      <li>
        <h2>Build the workflow in Loops</h2>
        <p>
          Create a date property called <code>onboardingCompletedAt</code>. Follow the{" "}
          <a
            href="https://loops.so/docs/guides/onboarding-completion"
            target="_blank"
            rel="noopener"
          >
            workflow guide
          </a>{" "}
          and link both emails to <code>/dashboard</code>. Test with two accounts and create a
          project in just one.
        </p>
      </li>
    </ol>
  );
}

function Template({ sample }: { sample: boolean }) {
  const { data } = useDraft();
  function field(key: keyof typeof data) {
    return sample ? data[key] : <code>{key}</code>;
  }
  return (
    <>
      <div className="proof-subject">
        <span>Subject</span>
        {field("subject")}
      </div>
      <div className="landscape" />
      <div className="proof-body">
        <h2>Hi {field("firstName")},</h2>
        <p>
          {field("workspace")} is ready. {field("nextStep")}
        </p>
        <div className="proof-action">
          <span className="mail-action">{field("buttonLabel")}</span>
          <small>
            <Icon name="link" size={14} />
            {field("buttonUrl")}
          </small>
        </div>
        <p>{signoff}</p>
      </div>
    </>
  );
}

function Workflow({ created }: { created: boolean }) {
  return (
    <ol className="sequence">
      <li>
        <Icon name="invite" />
        <strong>Verified signup</strong>
        <p>
          Trigger on <code>userSignedUp</code> once per contact.
        </p>
      </li>
      <li>
        <Icon name="mail" />
        <strong>Send the welcome email</strong>
        <p>Skip the separate transactional send.</p>
      </li>
      <li>
        <Icon name="clock" />
        <strong>Wait 3 days</strong>
      </li>
      <li>
        <Icon name="filter" />
        <strong>Check for a first project</strong>
        <p>
          Continue only if <code>onboardingCompletedAt</code> is empty. Select{" "}
          <b>All following nodes</b>.
        </p>
      </li>
      <li aria-live="polite">
        <Icon name={created ? "check" : "mail"} />
        <strong>{created ? "Skip the reminder" : "Send the reminder"}</strong>
        <p>
          {created
            ? "The user created a project during the wait."
            : "The user still hasn’t created a project."}
        </p>
      </li>
    </ol>
  );
}

function Example({ workflow }: { workflow: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const title = workflow ? "Loops workflow" : "Email template";
  return (
    <section className="output specimen" aria-label={title}>
      <div className="specimen-bar">
        <span>
          <Icon name={workflow ? "flow" : "mail"} size={17} />
          {title}
        </span>
        <label>
          {workflow ? "Project created" : "Sample data"}
          <input
            type="checkbox"
            role="switch"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
        </label>
      </div>
      <div className="output-body proof">
        {workflow ? <Workflow created={enabled} /> : <Template sample={enabled} />}
      </div>
    </section>
  );
}

export default function Setup() {
  const [workflow, setWorkflow] = useState(false);
  return (
    <main className="guide" id="template">
      <section className="guide-copy">
        <h1>Set up onboarding emails</h1>
        <div className="guide-choice" role="group" aria-label="Emails to send">
          <button aria-pressed={!workflow} onClick={() => setWorkflow(false)}>
            Welcome only
          </button>
          <button aria-pressed={workflow} onClick={() => setWorkflow(true)}>
            Welcome + reminder
          </button>
        </div>
        {workflow ? <WorkflowSteps /> : <TemplateSteps />}
      </section>
      <Example key={workflow ? "workflow" : "template"} workflow={workflow} />
    </main>
  );
}
