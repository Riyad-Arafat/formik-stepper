import React, { useState } from "react";

type PreviewWidth = "fluid" | "768" | "375";

export function PreviewFrame({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  const [width, setWidth] = useState<PreviewWidth>("fluid");

  return (
    <div className="preview-frame">
      <div className="preview-frame__toolbar">
        <label>
          Preview width
          <select value={width} onChange={(event) => setWidth(event.target.value as PreviewWidth)}>
            <option value="fluid">Fit available space</option>
            <option value="768">Tablet · 768 px</option>
            <option value="375">Phone · 375 px</option>
          </select>
        </label>
        {actions}
      </div>
      <div className="preview-frame__stage">
        <div className="preview-frame__surface" style={width === "fluid" ? undefined : { maxWidth: `${width}px` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
