import type { Color } from "@deck.gl/core";
import "./Legend.css";

interface LegendProps {
  inFlowColors: Color[];
  outFlowColors: Color[];
  selectedStation?: { name: string };
}

function colorToRgba(color: Color): string {
  const [r, g, b, a = 255] = color;
  return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
}

export default function Legend({
  inFlowColors,
  outFlowColors,
  selectedStation,
}: LegendProps) {
  return (
    <div className="legend">
      <div className="legend-header">
        <h3>Trip Flows</h3>
        {selectedStation && (
          <p className="selected-station">Selected: {selectedStation.name}</p>
        )}
      </div>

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
