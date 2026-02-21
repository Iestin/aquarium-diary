import React from 'react';
import { Form, Input, Button } from 'antd';

const FormComponent: React.FC = () => {
  return (
    <Form
      layout="vertical"
      style={{ padding: '16px' }}
    >
      <Form.Item
        label="Name"
        name="name"
        rules={[{ required: true, message: 'Please input your name!' }]}
      >
        <Input size="large" style={{ minHeight: '44px' }} />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" style={{ width: '100%', minHeight: '44px' }}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
};

export default FormComponent;