import { useState, useEffect, useCallback } from 'react';
import { message, Typography } from 'antd';
import CategoryList from '../components/Categories/CategoryList';
import { getCategories } from '../api/categories';
import type { CategoryResponse } from '../types/category';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>
        Categorías
      </Typography.Title>

      <CategoryList categories={categories} loading={loading} onChanged={load} />
    </div>
  );
}
