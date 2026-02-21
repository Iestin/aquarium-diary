import React from 'react';
import { Timeline } from 'antd';

const TankLogTimeline: React.FC = () => {
  // Ensure timeline is responsive and touch-friendly
  return (
    <div style={{ padding: '16px' }}>
      <Timeline mode="left">
        {/* Timeline items */}
      </Timeline>
    </div>
  );
};

export default TankLogTimeline;