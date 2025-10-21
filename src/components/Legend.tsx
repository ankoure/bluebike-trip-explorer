import type { Color } from "@deck.gl/core";
import type { FlowDirection } from "../types";
import "./Legend.css";

interface LegendProps {
  inFlowColors: Color[];
  outFlowColors: Color[];
  selectedStation?: { name: string };
  flowDirection?: FlowDirection;
  onFlowDirectionChange?: (direction: FlowDirection) => void;
  selectedMonth?: string;
  availableMonths?: Array<{ value: string; label: string }>;
  onMonthChange?: (month: string) => void;
}

function colorToRgba(color: Color): string {
  const [r, g, b, a = 255] = color;
  return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
}

export default function Legend({
  inFlowColors,
  outFlowColors,
  selectedStation,
  flowDirection = "all",
  onFlowDirectionChange,
  selectedMonth,
  availableMonths = [],
  onMonthChange,
}: LegendProps) {
  const handleDirectionChange = (direction: FlowDirection) => {
    if (onFlowDirectionChange && typeof onFlowDirectionChange === "function") {
      onFlowDirectionChange(direction);
    }
  };

  const handleMonthChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (onMonthChange && typeof onMonthChange === "function") {
      onMonthChange(event.target.value);
    }
  };

  return (
    <div className="legend">
      <div className="legend-header">
        <h3>Trip Flows</h3>
        {selectedStation && (
          <p className="selected-station">Selected: {selectedStation.name}</p>
        )}
      </div>

      {availableMonths.length > 0 && onMonthChange && (
        <div className="legend-section month-selector">
          <h4>Select Month</h4>
          <select
            className="month-select"
            value={selectedMonth}
            onChange={handleMonthChange}
          >
            {availableMonths.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedStation && onFlowDirectionChange && (
        <div className="legend-section direction-filter">
          <h4>Direction Filter</h4>
          <div className="direction-buttons">
            <button
              className={`direction-btn ${flowDirection === "all" ? "active" : ""}`}
              onClick={() => handleDirectionChange("all")}
            >
              All
            </button>
            <button
              className={`direction-btn ${flowDirection === "inbound" ? "active" : ""}`}
              onClick={() => handleDirectionChange("inbound")}
            >
              Inbound
            </button>
            <button
              className={`direction-btn ${flowDirection === "outbound" ? "active" : ""}`}
              onClick={() => handleDirectionChange("outbound")}
            >
              Outbound
            </button>
          </div>
        </div>
      )}

      <div className="legend-section">
        <h4>Inbound (Origins)</h4>
        <div className="legend-gradient">
          <div
            className="gradient-bar"
            style={{
              background: `linear-gradient(to right, ${inFlowColors.map(colorToRgba).join(", ")})`,
            }}
          />
          <div className="gradient-labels">
            <span>Low</span>
            <span>High</span>
          </div>
        </div>
      </div>

      <div className="legend-section">
        <h4>Outbound (Destinations)</h4>
        <div className="legend-gradient">
          <div
            className="gradient-bar"
            style={{
              background: `linear-gradient(to right, ${outFlowColors.map(colorToRgba).join(", ")})`,
            }}
          />
          <div className="gradient-labels">
            <span>Low</span>
            <span>High</span>
          </div>
        </div>
      </div>

      <div className="legend-section">
        <h4>Stations</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="station-dot default" />
            <span>Station</span>
          </div>
        </div>
      </div>

      <div className="legend-footer">
        <small>Click a station to view its flows</small>
      </div>
    </div>
  );
}
