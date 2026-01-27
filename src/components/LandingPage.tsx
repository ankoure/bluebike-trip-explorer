import React from 'react';
import { track } from '@vercel/analytics';
import { getAvailableSystems } from '../config/systems';
import './LandingPage.css';

interface LandingPageProps {
  onSystemSelect: (systemId: string) => void;
  animationData?: unknown;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSystemSelect,
}) => {
  const availableSystems = getAvailableSystems();

  return (
    <div className="landing-page">
      <div className="landing-content">
       

        <h1>Bike Share Trip Explorer</h1>
        <p className="subtitle">
          Explore and visualize bike share trip data from cities across the United States
        </p>
        <div className="system-selector">
          <h2>Select a City</h2>
          <div className="system-grid">
            {availableSystems.map((system) => (
              <button
                key={system.id}
                className="system-card"
                onClick={() => {
                  track('agency_selected', { agency: system.id, city: system.city });
                  onSystemSelect(system.id);
                }}
              >
                <div className="system-name">{system.name}</div>
                <div className="system-city">{system.city}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="landing-footer">
          <p>
            This tool allows you to visualize bike share trip patterns, explore station data,
            and analyze usage trends across different time periods.
          </p>
        </div>
      </div>
    </div>
  );
};
