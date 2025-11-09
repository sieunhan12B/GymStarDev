import React, { useEffect, useState } from 'react'
import { Tag, Button, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { categoryData } from '@/data/categoryData.js';
import DataTable from '@/components/DataTable/DataTable';
import Header from '@/components/Header/Header';

const Category = () => {
    const [loading, setLoading] = useState(true); // ✅ thêm loading
    const [data, setData] = useState([]);
  
    // ===== EFFECT: mô phỏng fetch data =====
    useEffect(() => {
      setLoading(true);
      // mô phỏng gọi API (fetch, axios,...)
      const timer = setTimeout(() => {
        setData(DataTable);
        setLoading(false);
      }, 500); // delay 1s cho UX mượt
  
      return () => clearTimeout(timer);
    }, []);


  const categoryColumns = [
    {
      title: "Tên danh mục",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <span
          className={`font-medium text-gray-900 ${record.gender ? "pl-4" : "font-semibold"
            }`}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      align: "center",
      render: (date) => (
        <span className="text-gray-500">
          {new Date(date).toLocaleDateString("vi-VN")}
        </span>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
          type="default"
            icon={<EditOutlined />}
            size="small"
            className="text-blue-500 border-blue-500 hover:bg-blue-50"
          />
          <Button
            icon={<DeleteOutlined />}
            size="small"
            danger
          />
        </Space>
      ),
    },
  ];

  useEffect(() => {
    document.title = "Quản lý danh mục sản phẩm - GymStar Admin";
  }, []);

  return (
     <div className="bg-white rounded-lg shadow-sm">
      <Header 
        filterOn={false}
        onAddItem={() => {}}
        itemName={"danh mục"}
        
      />
      <DataTable
        columns={categoryColumns}
        dataSource={categoryData}
        totalText="danh mục"
        loading={loading}
      />

      {/* {renderProductModal()} */}
    </div>
    
  )
}

export default Category
