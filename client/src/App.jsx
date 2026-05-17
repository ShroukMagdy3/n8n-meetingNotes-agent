import { useMemo, useState } from "react";
import axios from "axios";

const samples = [
  {
    title: "UI Sprint",
    label: "Design review",
    notes:
      "The team discussed the new dashboard UI. Ahmed will take charge of frontend development, Sara will review component spacing, and Omar will prepare test data. The deadline is Friday. Ahmed should share a progress update by Thursday afternoon, then the team will review the implementation in the next meeting.",
  },
  {
    title: "Launch Prep",
    label: "Product sync",
    notes:
      "Marketing and product reviewed the launch checklist for the mobile app release. Lina will finalize the announcement email, Karim will confirm the release notes, and Nada will update the help center article. The launch is planned for next Wednesday. Everyone should send blockers before Monday morning.",
  },
  {
    title: "Client Call",
    label: "Account meeting",
    notes:
      "The client asked for clearer reporting filters, faster export performance, and a short onboarding guide for managers. Youssef will investigate export speed, Mariam will draft the onboarding guide, and the design team will propose filter improvements. A follow-up call is scheduled for Tuesday.",
  },
  {
    title: "Bug Triage",
    label: "Engineering",
    notes:
      "Engineering reviewed three urgent bugs: login failures on older browsers, duplicate notifications, and slow loading on the analytics page. Nour will handle the login bug, Hassan will debug notifications, and Farah will profile analytics performance. Fixes should be ready for QA by Sunday evening.",
  },
];

const sectionMeta = {
  Summary: { icon: "S", tone: "summary" },
  "Key Points": { icon: "K", tone: "points" },
  "Action Items": { icon: "A", tone: "actions" },
  "Next Steps": { icon: "N", tone: "next" },
};

function extractAssistantText(payload) {
  if (!payload) return "";

  if (typeof payload === "string") {
    try {
      return extractAssistantText(JSON.parse(payload));
    } catch {
      return payload;
    }
  }

  if (payload.text) return payload.text;
  if (payload.result) return extractAssistantText(payload.result);
  if (payload.output_text) return payload.output_text;
  if (Array.isArray(payload.content)) {
    return payload.content.map(extractAssistantText).filter(Boolean).join("\n\n");
  }
  if (Array.isArray(payload.output)) {
    return payload.output.map(extractAssistantText).filter(Boolean).join("\n\n");
  }
  if (Array.isArray(payload)) {
    return payload.map(extractAssistantText).filter(Boolean).join("\n\n");
  }

  return "";
}

function parseSections(text) {
  const cleanText = text.trim();
  if (!cleanText) return [];

  const matches = [...cleanText.matchAll(/\*\*(.+?):\*\*/g)];
  if (!matches.length) {
    return [{ title: "Result", body: cleanText, items: [] }];
  }

  return matches.map((match, index) => {
    const title = match[1].trim();
    const start = match.index + match[0].length;
    const end = matches[index + 1]?.index ?? cleanText.length;
    const body = cleanText.slice(start, end).trim();
    const lines = body
      .split("\n")
      .map((line) => line.replace(/^-\s*/, "").trim())
      .filter(Boolean);

    return {
      title,
      body,
      items: lines.length > 1 || body.startsWith("-") ? lines : [],
    };
  });
}

export default function App() {
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeSample, setActiveSample] = useState("");

  const sections = useMemo(() => parseSections(extractAssistantText(result)), [result]);

  const generate = async () => {
    if (!notes.trim()) {
      setError("Add meeting notes first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult("");

      const res = await axios.post("http://localhost:5000/process-meeting", {
        notes,
      });

      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError("Could not generate the meeting brief. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="editor-panel" aria-label="Meeting notes input">
        <div className="brand-row">
          <div className="brand-mark">AI</div>
          <div>
            <p className="eyebrow">Meeting Notes AI Agent</p>
            <h1>
              Turn messy notes into a <span>sharp meeting brief.</span>
            </h1>
          </div>
        </div>

        <div className="sample-strip" aria-label="Sample meeting notes">
          {samples.map((sample) => (
            <button
              className={`sample-card ${activeSample === sample.title ? "active" : ""}`}
              key={sample.title}
              type="button"
              onClick={() => {
                setNotes(sample.notes);
                setActiveSample(sample.title);
                setError("");
              }}
            >
              <span>{sample.label}</span>
              <strong>{sample.title}</strong>
            </button>
          ))}
        </div>

        <div className="input-wrap">
          <div className="input-header">
            <div>
              <span>Meeting notes</span>
              <small>{notes.length ? `${notes.length} characters ready` : "Choose a sample or paste your own"}</small>
            </div>
            <button
              className="ghost-button"
              type="button"
              onClick={() => {
                setNotes("");
                setActiveSample("");
                setResult("");
                setError("");
              }}
            >
              Clear
            </button>
          </div>
          <textarea
            placeholder="Paste the raw meeting notes here..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setActiveSample("");
            }}
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button className="generate-button" onClick={generate} disabled={loading}>
          <span>{loading ? "Generating brief" : "Generate brief"}</span>
          <span className="button-icon">{loading ? "..." : "->"}</span>
        </button>
      </section>

      <section className="result-panel" aria-label="Generated meeting brief">
        <div className="result-header">
          <div>
            <p className="eyebrow">Assistant Response</p>
            <h2>Meeting brief</h2>
          </div>
          <span className="status-pill">{loading ? "Working" : sections.length ? "Ready" : "Waiting"}</span>
        </div>

        {loading ? (
          <div className="skeleton-stack" aria-label="Loading">
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : sections.length ? (
          <div className="brief-grid">
            {sections.map((section) => {
              const meta = sectionMeta[section.title] ?? { icon: section.title[0] || "R", tone: "default" };

              return (
                <article className={`brief-card ${meta.tone}`} key={section.title}>
                  <div className="card-title">
                    <span className="section-icon">{meta.icon}</span>
                    <h3>{section.title}</h3>
                  </div>

                  {section.items.length ? (
                    <ul>
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{section.body}</p>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-orbit">+</div>
            <h2>Your generated brief will appear here.</h2>
            <p>Summary, key points, action items, and next steps will be formatted automatically.</p>
          </div>
        )}
      </section>
    </main>
  );
}
