import React, { useState } from "react";

export function CodePanel({ title, code, id }: { title: string; code: string; id: string }) {
  const [copiedCode, setCopiedCode] = useState("");
  const [failed, setFailed] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <section className="code-panel" aria-labelledby={id}>
      <div className="code-panel__bar">
        <h2 id={id}>{title}</h2>
        <button type="button" onClick={copy}>Copy code</button>
      </div>
      <div className="code-panel__feedback" role="status">
        {failed ? "Clipboard unavailable. Select the code below to copy it." : copiedCode === code ? "Copied to clipboard." : ""}
      </div>
      <pre tabIndex={0} aria-label={title}><code>{code}</code></pre>
    </section>
  );
}
