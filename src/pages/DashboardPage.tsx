import { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Statistic, Table, Typography, Spin, Empty, Space, Dropdown, Button, message } from 'antd';
import {
  ShoppingOutlined,
  AppstoreOutlined,
  WarningOutlined,
  RiseOutlined,
  DownOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getProducts, getLowStockCount } from '../api/products';
import { getCategories } from '../api/categories';
import type { ProductResponse } from '../types/product';

export default function DashboardPage() {
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [recentProducts, setRecentProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    const results = await Promise.allSettled([
      getProducts({ page: 0, size: 0 }),
      getCategories(),
      getProducts({ page: 0, size: 5, sort: 'createdAt,desc' }),
      getLowStockCount(),
    ]);

    const [prodAll, cats, recent, lowCount] = results;

    if (prodAll.status === 'fulfilled') {
      setTotalProducts(prodAll.value.totalElements);
    } else {
      message.warning('No se pudo cargar el total de productos');
    }

    if (cats.status === 'fulfilled') {
      setTotalCategories(cats.value.length);
    } else {
      message.warning('No se pudieron cargar las categorías');
    }

    if (recent.status === 'fulfilled') {
      setRecentProducts(recent.value.content);
    } else {
      message.warning('No se pudieron cargar los productos recientes');
    }

    if (lowCount.status === 'fulfilled') {
      setLowStockCount(lowCount.value);
    } else {
      message.warning('No se pudo verificar el stock crítico');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const recentColumns: ColumnsType<ProductResponse> = [
    { title: 'Nombre', dataIndex: 'name', key: 'name', width: 250, render: (name: string) => <strong>{name}</strong> },
    {
      title: 'Precio',
      dataIndex: 'price',
      key: 'price',
      width: 110,
      align: 'right',
      render: (price: number) => `${Number(price).toFixed(2)} €`,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      width: 110,
      align: 'center',
      render: (stock: number) => stock,
    },
    {
      title: 'Categorías',
      key: 'categories',
      width: 180,
      render: (_, record) => {
        const cats = record.categories || [];
        if (cats.length === 0) return '-';
        return (
          <Dropdown
            menu={{ items: cats.map((c) => ({ key: c.id, label: c.name })) }}
            trigger={['click']}
          >
            <Button size="small" type="text" aria-label={`${cats.length} categorías`}>
              {cats.length} categoría{cats.length !== 1 ? 's' : ''} <DownOutlined />
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 24 }}>
        Dashboard
      </Typography.Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Productos"
              value={totalProducts}
              prefix={<ShoppingOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Categorías"
              value={totalCategories}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Stock Crítico"
              value={lowStockCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: lowStockCount > 0 ? '#faad14' : '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Productos Recientes"
              value={recentProducts.length}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Últimos productos añadidos" style={{ marginTop: 24 }}>
        {recentProducts.length === 0 ? (
          <Empty description="No hay productos" />
        ) : (
          <Table
            columns={recentColumns}
            dataSource={recentProducts}
            rowKey="id"
            pagination={false}
            locale={{ emptyText: 'No hay productos' }}
            scroll={{ x: 650 }}
            aria-label="Últimos productos añadidos"
          />
        )}
      </Card>
    </div>
  );
}
