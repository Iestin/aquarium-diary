import React from 'react';
import { useRouter } from 'next/router';
import LineChart from '../../components/LineChart';
import GraphControls from '../../components/GraphControls';
import useGraphFilters from '../../hooks/useGraphFilters';
import { fetchWaterData } from '../../services/waterDataApi';

const TanksDashboardPage: React.FC = () => {
  const router = useRouter();
  const [data, setData] = useState<WaterParameterData[]>([]);
  const { selectedParameters, dateRange } = useGraphFilters();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tankData = await fetchWaterData();
        setData(tankData);
      } catch (error) {
        console.error('Failed to fetch water data:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Tanks Dashboard</h1>
      <GraphControls />
      {data.map(tank => (
        <div key={tank.tankId}>
          <h2>Tank {tank.tankId}</h2>
          <LineChart data={tank.data} options={{ selectedParams: selectedParameters, dateRange }} />
        </div>
      ))}
    </div>
  );
};

export default TanksDashboardPage;