import { useState } from "react";
import type { Color } from "@deck.gl/core";
import type { FlowDirection, FlowBikeType, FlowMemberType } from "../types";
import type { SystemConfig } from "../config/systems";
import "./Legend.css";

interface LegendProps {
  inFlowColors: Color[];
  outFlowColors: Color[];
  selectedStation?: { name: string };
  flowDirection?: FlowDirection;
  flowBikeType?: FlowBikeType;
  flowMemberType?: FlowMemberType;
  onFlowDirectionChange?: (direction: FlowDirection) => void;
  onFlowBikeTypeChange?: (bikeType: FlowBikeType) => void;
  onFlowMemberTypeChange?: (memberType: FlowMemberType) => void;
  selectedMonth?: string;
  availableMonths?: Array<{ value: string; label: string }>;
  onMonthChange?: (month: string) => void;
  flowPercentage?: number;
  onFlowPercentageChange?: (percentage: number) => void;
  quantileBreakpoints?: number[];
  stationQuantileBreakpoints?: number[];
  systemConfig: SystemConfig;
  currentSystem: string;
  onSystemChange: (systemId: string) => void;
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
  flowBikeType = "all",
  flowMemberType = "all",
  onFlowDirectionChange,
  onFlowBikeTypeChange,
  onFlowMemberTypeChange,
  selectedMonth,
  availableMonths = [],
  onMonthChange,
  flowPercentage = 10,
  onFlowPercentageChange,
  quantileBreakpoints = [],
  stationQuantileBreakpoints = [],
  systemConfig,
}: LegendProps) {
  const [showInboundBreakpoints, setShowInboundBreakpoints] = useState(false);
  const [showOutboundBreakpoints, setShowOutboundBreakpoints] = useState(false);
  const [showStationBreakpoints, setShowStationBreakpoints] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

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

  const handleBikeTypeChange = (bikeType: FlowBikeType) => {
    if (onFlowBikeTypeChange && typeof onFlowBikeTypeChange === "function") {
      onFlowBikeTypeChange(bikeType);
    }
  };

  const handleMemberTypeChange = (memberType: FlowMemberType) => {
    if (
      onFlowMemberTypeChange &&
      typeof onFlowMemberTypeChange === "function"
    ) {
      onFlowMemberTypeChange(memberType);
    }
  };

  const handlePercentageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onFlowPercentageChange && typeof onFlowPercentageChange === "function") {
      onFlowPercentageChange(Number(event.target.value));
    }
  };

  return (
    <div className={`legend${isCollapsed ? ' collapsed' : ''}`}>
      <div className="legend-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Trip Flows</h3>
        <button
          className="legend-toggle-btn"
          aria-label={isCollapsed ? 'Expand legend' : 'Collapse legend'}
          onClick={() => setIsCollapsed((prev) => !prev)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '18px',
            cursor: 'pointer',
            padding: '4px',
            marginLeft: '8px',
            color: '#666',
            lineHeight: 1
          }}
        >
          {isCollapsed ? '▶' : '▼'}
        </button>
      </div>
      {!isCollapsed && (
        <>
          {selectedStation && (
            <p className="selected-station">Selected: {selectedStation.name}</p>
          )}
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
                  className={`direction-btn ${flowDirection === "all" ? "active" : ""
                    }`}
                  onClick={() => handleDirectionChange("all")}
                >
                  All
                </button>
                <button
                  className={`direction-btn ${flowDirection === "inbound" ? "active" : ""
                    }`}
                  onClick={() => handleDirectionChange("inbound")}
                >
                  Inbound
                </button>
                <button
                  className={`direction-btn ${flowDirection === "outbound" ? "active" : ""
                    }`}
                  onClick={() => handleDirectionChange("outbound")}
                >
                  Outbound
                </button>
              </div>
            </div>
          )}
          {selectedStation && onFlowBikeTypeChange && (
            <div className="legend-section bike-type-filter">
              <h4>{systemConfig.labels.bikeTypeLabel} Filter</h4>
              <div className="bike-type-buttons">
                <button
                  className={`bike-type-btn ${flowBikeType === "all" ? "active" : ""
                    }`}
                  onClick={() => handleBikeTypeChange("all")}
                >
                  All
                </button>
                <button
                  className={`bike-type-btn ${flowBikeType === "electric" ? "active" : ""
                    }`}
                  onClick={() => handleBikeTypeChange("electric")}
                >
                  {systemConfig.labels.electricLabel}
                </button>
                <button
                  className={`bike-type-btn ${flowBikeType === "regular" ? "active" : ""
                    }`}
                  onClick={() => handleBikeTypeChange("regular")}
                >
                  {systemConfig.labels.regularLabel}
                </button>
              </div>
            </div>
          )}
          {selectedStation && onFlowMemberTypeChange && (
            <div className="legend-section bike-type-filter">
              <h4>{systemConfig.labels.userTypeLabel} Filter</h4>
              <div className="bike-type-buttons">
                <button
                  className={`bike-type-btn ${flowMemberType === "all" ? "active" : ""
                    }`}
                  onClick={() => handleMemberTypeChange("all")}
                >
                  All
                </button>
                <button
                  className={`bike-type-btn ${flowMemberType === "member" ? "active" : ""
                    }`}
                  onClick={() => handleMemberTypeChange("member")}
                >
                  {systemConfig.labels.memberLabel}
                </button>
                <button
                  className={`bike-type-btn ${flowMemberType === "casual" ? "active" : ""
                    }`}
                  onClick={() => handleMemberTypeChange("casual")}
                >
                  {systemConfig.labels.casualLabel}
                </button>
              </div>
            </div>
          )}
          {onFlowPercentageChange && (
            <div className="legend-section percentage-filter">
              <h4>Trip Frequency</h4>
              <div className="percentage-slider">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={flowPercentage}
                  onChange={handlePercentageChange}
                  className="slider"
                />
                <div className="percentage-value">
                  Showing top {flowPercentage}% of trips
                </div>
              </div>
            </div>
          )}
          <div className="legend-section">
            <h4>Inbound (Origins)</h4>
            <div className="legend-gradient">
              <div
                className="gradient-bar"
                style={{
                  background: `linear-gradient(to right, ${inFlowColors
                    .map(colorToRgba)
                    .join(", ")})`,
                }}
              />
              <div className="gradient-labels">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
            {quantileBreakpoints.length > 0 && (
              <div className="quantile-breakpoints">
                <button
                  className="breakpoints-toggle"
                  onClick={() => setShowInboundBreakpoints(!showInboundBreakpoints)}
                >
                  <small>Trip count ranges</small>
                  <span className={`toggle-icon ${showInboundBreakpoints ? 'expanded' : 'collapsed'}`}>
                    {showInboundBreakpoints ? '▼' : '▶'}
                  </span>
                </button>
                {showInboundBreakpoints && (
                  <div className="breakpoint-list">
                    {quantileBreakpoints.map((breakpoint, index) => {
                      const nextBreakpoint = quantileBreakpoints[index + 1];
                      if (!nextBreakpoint) return null;
                      return (
                        <div key={index} className="breakpoint-item">
                          <div
                            className="breakpoint-color"
                            style={{ background: colorToRgba(inFlowColors[index]) }}
                          />
                          <span className="breakpoint-range">
                            {Math.round(breakpoint)}-{Math.round(nextBreakpoint)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="legend-section">
            <h4>Outbound (Destinations)</h4>
            <div className="legend-gradient">
              <div
                className="gradient-bar"
                style={{
                  background: `linear-gradient(to right, ${outFlowColors
                    .map(colorToRgba)
                    .join(", ")})`,
                }}
              />
              <div className="gradient-labels">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
            {quantileBreakpoints.length > 0 && (
              <div className="quantile-breakpoints">
                <button
                  className="breakpoints-toggle"
                  onClick={() => setShowOutboundBreakpoints(!showOutboundBreakpoints)}
                >
                  <small>Trip count ranges</small>
                  <span className={`toggle-icon ${showOutboundBreakpoints ? 'expanded' : 'collapsed'}`}>
                    {showOutboundBreakpoints ? '▼' : '▶'}
                  </span>
                </button>
                {showOutboundBreakpoints && (
                  <div className="breakpoint-list">
                    {quantileBreakpoints.map((breakpoint, index) => {
                      const nextBreakpoint = quantileBreakpoints[index + 1];
                      if (!nextBreakpoint) return null;
                      return (
                        <div key={index} className="breakpoint-item">
                          <div
                            className="breakpoint-color"
                            style={{ background: colorToRgba(outFlowColors[index]) }}
                          />
                          <span className="breakpoint-range">
                            {Math.round(breakpoint)}-{Math.round(nextBreakpoint)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="legend-section">
            <h4>Stations</h4>
            <div className="legend-items">
              <div className="legend-item">
                <div className="station-dot default" />
                <span>Station</span>
              </div>
            </div>
            <div className="station-size-legend">
              <small>Station size represents total trip volume (inbound + outbound)</small>
            </div>
            {stationQuantileBreakpoints.length > 0 && (
              <div className="quantile-breakpoints">
                <button
                  className="breakpoints-toggle"
                  onClick={() => setShowStationBreakpoints(!showStationBreakpoints)}
                >
                  <small>Station size ranges</small>
                  <span className={`toggle-icon ${showStationBreakpoints ? 'expanded' : 'collapsed'}`}>
                    {showStationBreakpoints ? '▼' : '▶'}
                  </span>
                </button>
                {showStationBreakpoints && (
                  <div className="breakpoint-list">
                    {stationQuantileBreakpoints.map((breakpoint, index) => {
                      const nextBreakpoint = stationQuantileBreakpoints[index + 1];
                      if (!nextBreakpoint) return null;
                      // Station sizes: 10, 25, 40, 55, 70 (baseRadius=30, quantile*(15) - 20)
                      const baseRadius = 30;
                      const size = baseRadius + index * 15 - 20;
                      return (
                        <div key={index} className="breakpoint-item">
                          <div
                            className="station-dot-size"
                            style={{
                              width: `${size / 3.5}px`,
                              height: `${size / 3.5}px`,
                              backgroundColor: 'rgba(100, 100, 100, 0.4)',
                              borderRadius: '50%',
                              flexShrink: 0
                            }}
                          />
                          <span className="breakpoint-range">
                            {Math.round(breakpoint).toLocaleString()}-{Math.round(nextBreakpoint).toLocaleString()} trips
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="legend-footer">
            <small>Click a station to view its flows</small>
          </div>
        </>
      )}
    </div>
  );
}
