import { useState, useEffect, useCallback } from 'react';
import { Table, Typography, Button, Space, Tooltip, Dropdown } from 'antd';
import { ArrowLeftOutlined, ExclamationCircleOutlined, DownOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import { getLowStockProducts } from '../api/products';
import type { ProductResponse } from '../types/product';

export default function LowStockPage() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const pageSize = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getLowStockProducts(page, pageSize);
      setProducts(data.content);
      setTotal(data.totalElements);
    } catch {
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: ColumnsType<ProductResponse> = [
    {
      title: '#',
      key: 'rowNumber',
      width: 50,
      render: (_: unknown, __: unknown, index: number) => page * pageSize + index + 1,
    },
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <Space>
          <strong>{name}</strong>
          {record.stock <= record.stockMin && (
            <Tooltip title="Stock crítico">
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: 'Precio',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      align: 'right',
      render: (price: number) => `${Number(price).toFixed(2)} €`,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      width: 100,
      align: 'center',
      render: (stock: number) => `${stock} uds`,
    },
    {
      title: 'Stock Mínimo',
      dataIndex: 'stockMin',
      key: 'stockMin',
      width: 110,
      align: 'center',
      render: (stockMin: number) => `${stockMin} uds`,
    },
    {
      title: 'Categorías',
      key: 'categories',
      width: 140,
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

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
          Volver
        </Button>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Productos con Stock Crítico
        </Typography.Title>
      </div>

      {total > 0 && (
        <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          Se encontraron {total} producto{total !== 1 ? 's' : ''} con stock igual o inferior al mínimo.
        </Typography.Text>
      )}

      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page + 1,
          pageSize,
          total,
          onChange: (p) => setPage(p - 1),
          showSizeChanger: false,
        }}
        locale={{ emptyText: 'No hay productos con stock crítico' }}
        scroll={{ x: 510 }}
        aria-label="Productos con stock crítico"
      />
    </div>
  );
}