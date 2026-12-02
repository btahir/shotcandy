"use client";
import { Switch } from "../ui/controls";
import { useApp, useUi } from "./context";

/** The corner credit: on by default, one click off, remembered. */
export function WatermarkToggle() {
  const app = useApp();
  const on = useUi((s) => s.exportSettings.watermark);
  return (
    <div className="toggle-row" data-testid="watermark-row">
      <span className="label">
        shotcandy.app in the corner
        <small>
          {on
            ? "A small credit that helps others find Shotcandy"
            : "Off: your images carry no mark"}
        </small>
      </span>
      <Switch
        checked={on}
        label="shotcandy.app in the corner"
        onChange={(watermark) => app.setExportSettings({ watermark })}
      />
    </div>
  );
}
