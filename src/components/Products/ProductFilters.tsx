import { Card, Row, Col, Input, InputNumber, Select, Button, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import type { ProductFilters as Filters } from '../../api/products';
import { getCategories } from '../../api/categories';
import type { CategoryResponse } from '../../types/category';

interface Props {
  onFilter: (filters: Filters) => void;
  loading: boolean;
  initialName?: string;
}

export default function ProductFilters({ onFilter, loading, initialName = '' }: Props) {
  const [name, setName] = useState(initialName);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [minStock, setMinStock] = useState<number | undefined>();
  const [categories, setCategories] = useState<CategoryResponse[]>([]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialName) {
      setName(initialName);
    }
  }, [initialName]);

  const handleFilter = () => {
    onFilter({
      name: name || undefined,
      categoryId,
      minPrice,
      maxPrice,
      minStock,
    });
  };

  const handleClear = () => {
    setName('');
    setCategoryId(undefined);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setMinStock(undefined);
    onFilter({});
  };

  return (
    <Card size="small" title="Filtros" style={{ marginBottom: 16 }}>
      <Row gutter={[12, 12]}>
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="Nombre"
            prefix={<SearchOutlined />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            allowClear
            aria-label="Filtrar por nombre"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Select
            placeholder="Categoría"
            value={categoryId}
            onChange={setCategoryId}
            allowClear
            style={{ width: '100%' }}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            aria-label="Filtrar por categoría"
          />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <InputNumber
            placeholder="Precio min"
            value={minPrice}
            onChange={(v) => setMinPrice(v ?? undefined)}
            min={0}
            style={{ width: '100%' }}
            aria-label="Precio mínimo"
          />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <InputNumber
            placeholder="Precio max"
            value={maxPrice}
            onChange={(v) => setMaxPrice(v ?? undefined)}
            min={0}
            style={{ width: '100%' }}
            aria-label="Precio máximo"
          />
        </Col>
        <Col xs={12} sm={6} md={3}>
          <InputNumber
            placeholder="Stock min"
            value={minStock}
            onChange={(v) => setMinStock(v ?? undefined)}
            min={0}
            style={{ width: '100%' }}
            aria-label="Stock mínimo"
          />
        </Col>
      </Row>
      <Row style={{ marginTop: 12 }}>
        <Col xs={24}>
          <Space wrap>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleFilter} loading={loading}>
              Buscar
            </Button>
            <Button icon={<ClearOutlined />} onClick={handleClear}>
              Limpiar
            </Button>
          </Space>
        </Col>
      </Row>
    </Card>
  );
}
