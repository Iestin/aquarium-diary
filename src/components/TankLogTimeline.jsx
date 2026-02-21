import React from 'react';
import './TankLogTimeline.css';

const TankLogTimeline = ({ data }) => {
  return (
    <div className="timeline-container">
      {data.map((entry, index) => (
        <div key={index} className="timeline-item">
          <div className="timeline-dot"></div>
          <div className="timeline-content">
            <h3>{entry.title}</h3>
            <p>{entry.description}</p>
            <span>{entry.date}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TankLogTimeline;