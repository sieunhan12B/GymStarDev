import React, { useState } from 'react';
import { Table, Tag, Button, Input, Select, Modal, Image, Space, Card, Descriptions } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { productData } from '@/data/productData.js';

const Product = () => {
  // ===== STATE =====
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // ===== UTILITIES =====
  const formatPrice = (price) => 
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const calculateFinalPrice = (price, discount) => price - (price * discount / 100);

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setIsModalVisible(true);
  };

  // ===== FILTERING =====
  const filteredData = productData.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.category.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...new Set(productData.map(item => item.category))];

  // ===== TABLE COLUMNS =====
  const productColumns = [
    {
      title: 'Hình ảnh',
      dataIndex: 'thumbnail',
      key: 'thumbnail',
      width: 100,
      render: (thumbnail) => <Image src={thumbnail} alt="product" width={60} height={60} className="rounded-lg object-cover" />,
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      render: (text) => <span className="font-medium text-gray-900">{text}</span>,
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (category) => <Tag color="blue" className="rounded-full">{category}</Tag>,
    },
    {
      title: 'Giá gốc',
      dataIndex: 'price',
      key: 'price',
      width: 130,
      render: (price) => <span className="text-gray-600">{formatPrice(price)}</span>,
    },
    {
      title: 'Giảm giá',
      dataIndex: 'discount',
      key: 'discount',
      width: 100,
      render: (discount) =>
        discount > 0 ? <Tag color="red" className="rounded-full">-{discount}%</Tag> : <Tag color="default" className="rounded-full">0%</Tag>,
    },
    {
      title: 'Giá bán',
      key: 'finalPrice',
      width: 130,
      render: (_, record) => (
        <span className="font-semibold text-green-600">
          {formatPrice(calculateFinalPrice(record.price, record.discount))}
        </span>
      ),
    },
    {
      title: 'Biến thể',
      dataIndex: 'variants',
      key: 'variants',
      width: 100,
      align: 'center',
      render: (variants) => <Tag color="purple" className="rounded-full">{variants.length} biến thể</Tag>,
    },
    {
      title: 'Tồn kho',
      dataIndex: 'variants',
      key: 'stock',
      width: 100,
      align: 'center',
      render: (variants) => {
        const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
        return (
          <Tag color={totalStock > 10 ? 'green' : totalStock > 0 ? 'orange' : 'red'} className="rounded-full">
            {totalStock}
          </Tag>
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="primary" icon={<EyeOutlined />} size="small" onClick={() => handleViewDetails(record)} className="bg-blue-500 hover:bg-blue-600">Xem</Button>
          <Button type="default" icon={<EditOutlined />} size="small" className="text-orange-500 border-orange-500 hover:bg-orange-50" />
          <Button type="default" danger icon={<DeleteOutlined />} size="small" />
        </Space>
      ),
    },
  ];

  const variantColumns = [
    { title: 'SKU', dataIndex: 'sku', key: 'sku', render: (text) => <span className="font-mono text-sm">{text}</span> },
    { title: 'Màu sắc', dataIndex: 'color', key: 'color', render: (color) => <Tag color="cyan">{color}</Tag> },
    { title: 'Kích thước', dataIndex: 'size', key: 'size', render: (size) => <Tag color="geekblue">{size}</Tag> },
    {
      title: 'Tồn kho',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock) => (
        <Tag color={stock > 10 ? 'green' : stock > 0 ? 'orange' : 'red'}>
          {stock} sản phẩm
        </Tag>
      ),
    },
    {
      title: 'Hình ảnh',
      dataIndex: 'images',
      key: 'images',
      render: (images) => (
        <Image.PreviewGroup>
          <div className="flex gap-2">
            {images.slice(0, 3).map((img, idx) => (
              <Image key={idx} src={img} width={50} height={50} className="rounded object-cover" />
            ))}
          </div>
        </Image.PreviewGroup>
      ),
    },
  ];

  // ===== RENDER HELPERS =====
  const renderHeader = () => (
    <div className="p-6 border-b border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý sản phẩm</h1>
        <Button type="primary" icon={<PlusOutlined />} size="large" className="bg-blue-500">
          Thêm sản phẩm
        </Button>
      </div>
      {renderFilters()}
    </div>
  );

  const renderFilters = () => (
    <div className="flex gap-4 flex-wrap">
      <Input
        placeholder="Tìm kiếm sản phẩm..."
        prefix={<SearchOutlined className="text-gray-400" />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        className="w-64"
        size="large"
      />
      <Select value={categoryFilter} onChange={setCategoryFilter} className="w-48" size="large">
        {categories.map(cat => (
          <Select.Option key={cat} value={cat}>
            {cat === 'all' ? 'Tất cả danh mục' : cat}
          </Select.Option>
        ))}
      </Select>
    </div>
  );

  const renderTable = () => (
    <div className="p-6">
      <Table
        columns={productColumns}
        dataSource={filteredData}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} sản phẩm`,
        }}
        scroll={{ x: 1200 }}
        className="border border-gray-200 rounded-lg"
      />
    </div>
  );

  const renderProductModal = () => (
    <Modal
      title={null}
      open={isModalVisible}
      onCancel={() => setIsModalVisible(false)}
      footer={null}
      width={900}
      centered
    >
      {selectedProduct && (
        <div className="py-4">
          {renderModalHeader()}
          {renderProductInfo()}
          {renderSpecs()}
          {renderVariants()}
          {renderModalActions()}
        </div>
      )}
    </Modal>
  );

  const renderModalHeader = () => (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedProduct.name}</h2>
      <Tag color="blue" className="text-sm">{selectedProduct.category}</Tag>
    </div>
  );

  const renderProductInfo = () => (
    <Card className="mb-6 bg-gray-50">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <Image src={selectedProduct.thumbnail} alt={selectedProduct.name} className="rounded-lg w-full" />
        </div>
        <div>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Mô tả">{selectedProduct.description}</Descriptions.Item>
            <Descriptions.Item label="Giá gốc">
              <span className="text-gray-500 line-through">{formatPrice(selectedProduct.price)}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Giảm giá">
              <Tag color="red">-{selectedProduct.discount}%</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Giá bán">
              <span className="text-xl font-bold text-green-600">
                {formatPrice(calculateFinalPrice(selectedProduct.price, selectedProduct.discount))}
              </span>
            </Descriptions.Item>
          </Descriptions>
        </div>
      </div>
    </Card>
  );

  const renderSpecs = () => (
    <Card title="Thông số kỹ thuật" className="mb-6" size="small">
      <Descriptions column={2} bordered size="small">
        {Object.entries(selectedProduct.specs).map(([key, value]) => (
          <Descriptions.Item key={key} label={key.charAt(0).toUpperCase() + key.slice(1)}>
            {value}
          </Descriptions.Item>
        ))}
      </Descriptions>
    </Card>
  );

  const renderVariants = () => (
    <Card title={`Biến thể sản phẩm (${selectedProduct.variants.length})`} size="small">
      <Table
        columns={variantColumns}
        dataSource={selectedProduct.variants}
        rowKey="id"
        pagination={false}
        size="small"
      />
    </Card>
  );

  const renderModalActions = () => (
    <div className="flex justify-end gap-3 mt-6">
      <Button size="large" onClick={() => setIsModalVisible(false)}>Đóng</Button>
      <Button type="primary" icon={<EditOutlined />} size="large" className="bg-orange-500">Chỉnh sửa</Button>
      <Button type="primary" danger icon={<DeleteOutlined />} size="large">Xóa sản phẩm</Button>
    </div>
  );

  // ===== MAIN RENDER =====
  return (
    <div className="bg-white rounded-lg shadow-sm">
      {renderHeader()}
      {renderTable()}
      {renderProductModal()}
    </div>
  );
};

export default Product;
