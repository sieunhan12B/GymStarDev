import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Input, Select, Modal, Image, Space, Card, Descriptions } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { userData } from '@/data/userData.js';
import Header from '@/components/Header/Header';
import DataTable from '@/components/DataTable/DataTable';
import dayjs from 'dayjs';
import { removeVietnameseTones } from '@/utils/removeVietnameseTones';

const User = () => {
  // ===== STATE =====
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true); // ✅ thêm loading
  const [data, setData] = useState([]);

  // ===== EFFECT: mô phỏng fetch data =====
  useEffect(() => {
    setLoading(true);
    // mô phỏng gọi API (fetch, axios,...)
    const timer = setTimeout(() => {
      setData(userData);
      setLoading(false);
    }, 500); // delay 1s cho UX mượt

    return () => clearTimeout(timer);
  }, []);

  // ===== FILTERING =====
  const filteredData = data.filter(item => {
    const matchesSearch =
     removeVietnameseTones(item.name).toLowerCase().trim().includes(searchText.toLowerCase())
    return matchesSearch;
  });

  // ===== TABLE COLUMNS =====
  const userColumns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="font-medium text-gray-900">{record.name}</span>
            <span className="text-gray-400 text-sm">{record.email}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
      render: (phone) => <span className="text-gray-600">{phone}</span>,
    },

    {
      title: 'Gender',
      dataIndex: 'gender',
      key: 'gender',
      width: 120,
      filters: [
        { text: 'Male', value: 'male' },
        { text: 'Female', value: 'female' },
      ],
      onFilter: (value, record) => record.gender === value,
      render: (gender) => (
        <Tag color={gender === 'male' ? 'blue' : 'pink'} className="rounded-full">
          {gender === 'male' ? 'Male' : 'Female'}
        </Tag>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      filters: [
        { text: 'Admin', value: 'admin' },
        { text: 'User', value: 'user' },
      ],
      onFilter: (value, record) => record.role === value,
      render: (role) => (
        <Tag color={role === 'admin' ? 'gold' : 'green'} className="rounded-full">
          {role.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: [
        { text: 'Active', value: 'active' },
        { text: 'InActive', value: 'inactive' },
        { text: 'Banned', value: 'banned' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const color = status === 'active' ? 'green' : status === 'inactive' ? 'gray' : 'red';
        return <Tag color={color} className="rounded-full">{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Action',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="default"
            icon={<EditOutlined />}
            size="small"
            className="text-orange-500 border-orange-500 hover:bg-orange-50"
          />
          <Button type="default" danger icon={<DeleteOutlined />} size="small" />
        </Space>
      ),
    },

  ];
  // ===== MAIN RENDER =====
  return (

    <div className="bg-white rounded-lg shadow-sm">
      <Header
        searchText={searchText}
        setSearchText={setSearchText}

        onAddItem={() => { }}
        itemName={"người dùng"}
        categoryFilterOn={false}
      />
      <DataTable
        columns={userColumns}
        dataSource={filteredData}
        totalText="người dùng"
        loading={loading}
      />

    </div>
  )
}

export default User
