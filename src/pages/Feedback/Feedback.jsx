import React, { useEffect, useState } from 'react'
import DataTable from '@/components/DataTable/DataTable'
import { Tag, Button, Space, Tooltip } from 'antd';
import { EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { feedbackData } from '@/data/feedbackData.js';
import Header from '@/components/Header/Header';

const Feedback = () => {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true); // ✅ thêm loading
  const [data, setData] = useState([]);
  // ===== EFFECT: mô phỏng fetch data =====
  useEffect(() => {
    setLoading(true);
    // mô phỏng gọi API (fetch, axios,...)
    const timer = setTimeout(() => {
      setData(feedbackData);
      setLoading(false);
    }, 500); // delay 1s cho UX mượt

    return () => clearTimeout(timer);
  }, []);

  // ===== FILTERING =====
  const filteredData = data.filter(item => {
    const matchesCategory = categoryFilter === 'all' || item.type === categoryFilter;
    return matchesCategory;
  });

  const categories = ['all', ...new Set(feedbackData.map(item => item.type))];



  const feedbackColumns = [
    {
      title: "User",
      dataIndex: "userName",
      key: "user",
      width: 120,
      render: (userName) => (
        <span className="font-medium text-gray-900">{userName}</span>
      ),
    },
    {
      title: "Loại",
      dataIndex: "type",
      key: "type",
      width: 140,
      render: (type) => {
        let color = "blue";

        if (type === "Khiếu nại") color = "red";
        if (type === "Lỗi hệ thống") color = "orange";
        if (type === "Góp ý") color = "green";
        if (type === "Cải thiện dịch vụ") color = "purple";
        if (type === "Cải thiện giao hàng") color = "cyan";

        return <Tag color={color} className="rounded-full">{type}</Tag>;
      },
    },
    {
      title: "Nội dung",
      dataIndex: "message",
      key: "message",
      width: 350,
      render: (msg) => (
        <Tooltip title={msg}>
          <span className="text-gray-700">
            {msg.length > 50 ? msg.slice(0, 50) + "..." : msg}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "Phản hồi",
      dataIndex: "reply",  // vẫn giữ
      key: "reply",
      width: 300,

      filters: [
        { text: "Đã phản hồi", value: "hasReply" },
        { text: "Chưa phản hồi", value: "noReply" }
      ],

      onFilter: (value, record) => {
        if (value == "hasReply") {
          return record.reply !== null && record.reply !== undefined;
        }
        if (value == "noReply") {
          return record.reply === null;
        }
        return true;
      },

      render: (_, record) => {
        const reply = record.reply;

        if (reply === null) {
          return <Tag color="red">Chưa phản hồi</Tag>;
        }

        return (
          <Tooltip title={reply.message}>
            <span>
              {reply.message.length > 40
                ? reply.message.slice(0, 40) + "..."
                : reply.message}
            </span>
          </Tooltip>
        );
      },
    },

    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 160,
      render: (date) => (
        <span className="text-gray-600">{dayjs(date).format("DD/MM/YYYY HH:mm")}</span>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 120,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            className="bg-blue-500 hover:bg-blue-600"
            onClick={() => handleViewFeedback(record)}
          >
            Xem
          </Button>

          <Button
            danger
            icon={<DeleteOutlined />}
            size="small"
          />
        </Space>
      ),
    },
  ];
  return (
    <div className="bg-white rounded-lg shadow-sm">
      <Header
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        categories={categories}
        onAddItem={() => { }}
        itemName={"đóng góp ý kiến"}
        addItemOn={false}
        searchTextOn={false}
      />
      <DataTable
        columns={feedbackColumns}
        dataSource={filteredData}
        loading={loading}
        totalText="sản phẩm"
      />


    </div>
  )
}

export default Feedback
