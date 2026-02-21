import React, { useState } from 'react';
import { Form, Input, DatePicker, Select, Button } from 'antd';
import moment from 'moment';

const { Option } = Select;

interface Tank {
  id: number;
  name: string;
}

const tanks: Tank[] = [
  { id: 1, name: 'Tank A' },
  { id: 2, name: 'Tank B' },
];

const AdditiveLogForm: React.FC = () => {
  const [form] = Form.useForm();
  const [date, setDate] = useState(moment());

  const handleDateChange = (value: moment.Moment | null) => {
    if (value) {
      setDate(value);
    }
  };

  const onFinish = (values: any) => {
    console.log('Additive log entry:', values);
    // Here you would typically send the form data to a backend API
  };

  return (
    <Form form={form} onFinish={onFinish}>
      <Form.Item
        name="tank"
        label="Tank"
        rules={[{ required: true, message: 'Please select a tank' }]}
      >
        <Select placeholder="Select a tank">
          {tanks.map((tank) => (
            <Option key={tank.id} value={tank.id}>
              {tank.name}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item
        name="additiveName"
        label="Additive Name"
        rules={[{ required: true, message: 'Please enter the additive name' }]}
      >
        <Input placeholder="e.g., Fertilizer" />
      </Form.Item>

      <Form.Item name="amount" label="Amount/Dosage">
        <Input placeholder="Enter amount or dosage" />
      </Form.Item>

      <Form.Item
        name="dateTime"
        label="Date/Time"
        rules={[{ required: true, message: 'Please select a date and time' }]}
      >
        <DatePicker showTime defaultValue={moment()} onChange={handleDateChange} />
      </Form.Item>

      <Form.Item name="comment" label="Comment/Notes">
        <Input.TextArea placeholder="Enter any comments or notes" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit">
          Log Additive
        </Button>
      </Form.Item>
    </Form>
  );
};

export default AdditiveLogForm;