import { useState, useCallback, useRef, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Tooltip, Dropdown } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined, ExclamationCircleOutlined, DownOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { ProductResponse } from '../../types/product';

interface Props {
  products: ProductResponse[];
  loading: boolean;
  onEdit: (product: ProductResponse) => void;
  onDelete: (id: number) => void;
  onCreate: () => void;
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number, size: number) => void;
  onSortChange?: (field: string, order: 'ascend' | 'descend' | null) => void;
  sortField?: string;
  sortOrder?: 'ascend' | 'descend' | null;
}

const categoryItems = (categories: ProductResponse['categories']) =>
  categories.map((c) => ({ key: c.id, label: c.name }));

function ResizableHeader(props: Record<string, unknown>) {
  const { onResize, width: _width, children, ...restProps } = props as {
    onResize?: (delta: number) => void;
    width?: number;
    children: React.ReactNode;
    [key: string]: unknown;
  };

  const thRef = useRef<HTMLTableHeaderCellElement>(null);
  const onResizeRef = useRef(onResize);
  onResizeRef.current = onResize;

  const dragRef = useRef({ dragging: false, startX: 0, startWidth: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragRef.current.dragging) return;
      const delta = e.clientX - dragRef.current.startX;
      const newWidth = Math.max(50, dragRef.current.startWidth + delta);
      onResizeRef.current?.(newWidth);
    };

    const handleMouseUp = () => {
      dragRef.current.dragging = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (!onResize) {
    return <th ref={thRef} {...restProps}>{children}</th>;
  }

  return (
    <th ref={thRef} {...restProps} style={{ ...(restProps.style as React.CSSProperties || {}), position: 'relative' }}>
      {children}
      <div
        onMouseDown={(e) => {
          e.preventDefault();
          dragRef.current.dragging = true;
          dragRef.current.startX = e.clientX;
          dragRef.current.startWidth = (thRef.current?.getBoundingClientRect().width || 0);
          document.body.style.cursor = 'col-resize';
          document.body.style.userSelect = 'none';
        }}
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: 5,
          cursor: 'col-resize',
          background: 'transparent',
          zIndex: 1,
        }}
      />
    </th>
  );
}

const initialWidths: Record<string, number> = {
  name: 180,
  description: 140,
  price: 80,
  stock: 70,
  stockMin: 70,
  categories: 130,
  createdAt: 100,
  actions: 90,
};

export default function ProductList({
  products,
  loading,
  onEdit,
  onDelete,
  onCreate,
  total,
  page,
  pageSize,
  onPageChange,
  onSortChange,
  sortField,
  sortOrder,
}: Props) {
  const [colWidths, setColWidths] = useState<Record<string, number>>(initialWidths);

  const handleResize = useCallback((key: string) => {
    return (newWidth: number) => {
      setColWidths((prev) => ({ ...prev, [key]: newWidth }));
    };
  }, []);

  const handleTableChange = (
    _pagination: unknown,
    _filters: unknown,
    sorter: unknown,
    extra: { action: string }
  ) => {
    if (!onSortChange || extra.action !== 'sort') return;
    const s = sorter as { field?: string; order?: 'ascend' | 'descend' };
    if (s.field && s.order) {
      onSortChange(s.field as string, s.order);
    } else {
      onSortChange('', null);
    }
  };

  const getSortOrder = (field: string): 'ascend' | 'descend' | null => {
    if (sortField === field) return sortOrder ?? null;
    return null;
  };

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
      width: colWidths.name,
      sorter: true,
      sortOrder: getSortOrder('name'),
      onHeaderCell: () => ({
        width: colWidths.name,
        onResize: handleResize('name'),
      }),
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
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      width: colWidths.description,
      ellipsis: true,
      onHeaderCell: () => ({
        width: colWidths.description,
        onResize: handleResize('description'),
      }),
      render: (desc: string) =>
        desc ? <Tooltip title={desc}>{desc.length > 40 ? `${desc.slice(0, 40)}...` : desc}</Tooltip> : '-',
    },
    {
      title: 'Precio',
      dataIndex: 'price',
      key: 'price',
      width: colWidths.price,
      align: 'right',
      sorter: true,
      sortOrder: getSortOrder('price'),
      onHeaderCell: () => ({
        width: colWidths.price,
        onResize: handleResize('price'),
      }),
      render: (price: number) => `${Number(price).toFixed(2)} €`,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      width: colWidths.stock,
      align: 'center',
      sorter: true,
      sortOrder: getSortOrder('stock'),
      onHeaderCell: () => ({
        width: colWidths.stock,
        onResize: handleResize('stock'),
      }),
      render: (stock: number) => stock,
    },
    {
      title: 'Stock Min',
      dataIndex: 'stockMin',
      key: 'stockMin',
      width: colWidths.stockMin,
      align: 'center',
      onHeaderCell: () => ({
        width: colWidths.stockMin,
        onResize: handleResize('stockMin'),
      }),
    },
    {
      title: 'Categorías',
      key: 'categories',
      width: colWidths.categories,
      onHeaderCell: () => ({
        width: colWidths.categories,
        onResize: handleResize('categories'),
      }),
      render: (_, record) => {
        const cats = record.categories || [];
        if (cats.length === 0) return '-';
        return (
          <Dropdown menu={{ items: categoryItems(cats) }} trigger={['click']}>
            <Button size="small" type="text" aria-label={`${cats.length} categorías`}>
              {cats.length} categoría{cats.length !== 1 ? 's' : ''} <DownOutlined />
            </Button>
          </Dropdown>
        );
      },
    },
    {
      title: 'Creado',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: colWidths.createdAt,
      sorter: true,
      sortOrder: getSortOrder('createdAt'),
      onHeaderCell: () => ({
        width: colWidths.createdAt,
        onResize: handleResize('createdAt'),
      }),
      render: (date: string) => (date ? new Date(date).toLocaleDateString() : '-'),
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: colWidths.actions,
      onHeaderCell: () => ({
        width: colWidths.actions,
        onResize: handleResize('actions'),
      }),
      render: (_, record) => (
        <Space>
          <Tooltip title="Editar">
            <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(record)} aria-label={`Editar ${record.name}`} />
          </Tooltip>
          <Popconfirm title="¿Eliminar producto?" onConfirm={() => onDelete(record.id)} okText="Sí" cancelText="No">
            <Tooltip title="Eliminar">
              <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Eliminar ${record.name}`} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate} aria-label="Nuevo Producto">
          Nuevo Producto
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={{ spinning: loading, delay: 200 }}
        onChange={handleTableChange}
        components={{
          header: {
            cell: ResizableHeader,
          },
        }}
        style={{ tableLayout: 'fixed' }}
        pagination={{
          current: page + 1,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `${t} productos`,
          onChange: (p, s) => onPageChange(p - 1, s),
        }}
        locale={{ emptyText: 'No hay productos' }}
        aria-label="Listado de productos"
        rowClassName={() => 'fade-in-row'}
      />
    </>
  );
}
