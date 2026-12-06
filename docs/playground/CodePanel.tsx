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

  function download() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = title;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="code-panel" aria-labelledby={id}>
      <div className="code-panel__bar">
        <h2 id={id}>{title}</h2>
        <div className="code-panel__actions">
          <button type="button" onClick={download}>Download TSX</button>
          <button type="button" onClick={copy}>Copy code</button>
        </div>
      </div>
      <div className="code-panel__feedback" role="status">
        {failed ? "Clipboard unavailable. Select the code below to copy it." : copiedCode === code ? "Copied to clipboard." : ""}
      </div>
      <pre tabIndex={0} aria-label={title}><code>{code}</code></pre>
    </section>
  );
}
