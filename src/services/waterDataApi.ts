import axios from 'axios';
import { WaterParameter, WaterDataResponse } from '../types/waterData';

const API_BASE_URL = 'https://api.example.com'; // Replace with actual API base URL

export const fetchWaterData = async (
  tankId: string,
  parameters: WaterParameter[],
  timeRange: '7d' | '30d' | '90d' | 'all'
): Promise<WaterDataResponse> => {
  try {
    const response = await axios.get<WaterDataResponse>(`${API_BASE_URL}/water-data`, {
      params: {
        tankId,
        parameters: parameters.join(','),
        timeRange
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error fetching water data:', error);
    throw new Error('Failed to fetch water data');
  }
};