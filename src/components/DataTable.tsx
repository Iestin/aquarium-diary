import React from 'react';
import { Table } from 'antd';

const DataTable: React.FC = () => {
  // Ensure table is responsive and touch-friendly
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      responsive: ['sm'], // Only show on small screens
    },
    // other columns
  ];

  const data = [
    {
      key: '1',
      name: 'John Brown',
    },
    // other data
  ];

  return (
    <div style={{ padding: '16px' }}>
      <Table
        columns={columns}
        dataSource={data}
        scroll={{ x: true }}
        size="small"
      />
    </div>
  );
};

export default DataTable;