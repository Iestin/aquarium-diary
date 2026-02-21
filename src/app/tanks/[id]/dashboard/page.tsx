import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import LineChart from '../../components/LineChart';
import GraphControls from '../../components/GraphControls';
import useGraphFilters from '../../hooks/useGraphFilters';
import { fetchWaterDataByTank } from '../../services/waterDataApi';

const TankDashboardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<WaterParameterData[]>([]);
  const { selectedParameters, dateRange } = useGraphFilters();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tankData = await fetchWaterDataByTank(id);
        setData(tankData);
      } catch (error) {
        console.error('Failed to fetch water data:', error);
      }
    };

    fetchData();
  }, [id]);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Tank {id} Dashboard</h1>
      <GraphControls />
      <LineChart data={data} options={{ selectedParams: selectedParameters, dateRange }} />
    </div>
  );
};

export default TankDashboardPage;