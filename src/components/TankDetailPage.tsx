import React from 'react';
import TankLogTimeline from './TankLogTimeline';
import { Tank } from '../types';

interface TankDetailPageProps {
  tank: Tank;
}

const TankDetailPage: React.FC<TankDetailPageProps> = ({ tank }) => {
  return (
    <div className="tank-detail-page">
      <h1>{tank.name}</h1>
      <TankLogTimeline tank={tank} />
    </div>
  );
};

export default TankDetailPage;