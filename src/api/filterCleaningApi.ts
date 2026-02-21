// Mock API implementation for demonstration purposes
export const logFilterCleaning = async (data: {
  tankId: number;
  dateTime: string;
  comment?: string;
}) => {
  // In a real implementation, this would make an actual API call
  // Example: await fetch('/api/filter-cleaning', { method: 'POST', body: JSON.stringify(data) })
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Validate required fields
  if (!data.tankId || !data.dateTime) {
    throw new Error('Tank ID and Date/Time are required');
  }
  
  return { success: true, data };
};

export const getFilterCleaningHistory = async (tankId: number) => {
  // In a real implementation, this would make an actual API call
  // Example: await fetch(`/api/filter-cleaning/history/${tankId}`)
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock response
  return [
    { id: 1, tankId, dateTime: '2023-05-15T10:30:00', comment: 'Regular cleaning' },
    { id: 2, tankId, dateTime: '2023-06-20T14:15:00', comment: 'Deep cleaning' },
  ];
};