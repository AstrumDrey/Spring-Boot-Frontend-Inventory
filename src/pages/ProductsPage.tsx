import { useState, useEffect, useCallback, useRef } from 'react';
import { message, Typography } from 'antd';
import { useSearchParams } from 'react-router-dom';
import ProductFilters from '../components/Products/ProductFilters';
import ProductList from '../components/Products/ProductList';
import ProductForm from '../components/Products/ProductForm';
import { getProducts, deleteProduct } from '../api/products';
import type { ProductFilters as Filters } from '../api/products';
import type { ProductResponse, ProductRequest } from '../types/product';

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const initialName = searchParams.get('q') || '';

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Filters>(initialName ? { name: initialName } : {});
  const [sortField, setSortField] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend' | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<{ id: number; values: ProductRequest } | null>(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (p: number, s: number, f: Filters, sf: string, so: string | null) => {
      const id = ++requestId.current;
      setLoading(true);
      try {
        const sortParam = so && sf ? `${sf},${so === 'ascend' ? 'asc' : 'desc'}` : undefined;
        const data = await getProducts({ ...f, sort: sortParam, page: p, size: s });
        if (id !== requestId.current) return;
        setProducts(data.content);
        setTotal(data.totalElements);
      } catch (err) {
        if (id !== requestId.current) return;
        message.error(err instanceof Error ? err.message : 'Error al cargar productos');
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    load(page, pageSize, filters, sortField, sortOrder);
  }, [page, pageSize, filters, sortField, sortOrder, load]);

  const handleFilter = (f: Filters) => {
    setFilters(f);
    setPage(0);
  };

  const handlePageChange = (p: number, s: number) => {
    setPage(p);
    setPageSize(s);
  };

  const handleSortChange = (field: string, order: 'ascend' | 'descend' | null) => {
    setSortField(field);
    setSortOrder(order);
    setPage(0);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteProduct(id);
      message.success('Producto eliminado');
      load(page, pageSize, filters, sortField, sortOrder);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  const handleEdit = (product: ProductResponse) => {
    setEditProduct({
      id: product.id,
      values: {
        name: product.name,
        description: product.description || '',
        price: product.price,
        stock: product.stock,
        stockMin: product.stockMin,
        categoryIds: product.categories.map((c) => c.id),
      },
    });
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditProduct(null);
    setFormOpen(true);
  };

  const handleSaved = () => {
    load(page, pageSize, filters, sortField, sortOrder);
  };

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 16 }}>
        Productos
      </Typography.Title>

      <ProductFilters onFilter={handleFilter} loading={loading} initialName={initialName} />
      <ProductList
        products={products}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCreate={handleCreate}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        sortField={sortField}
        sortOrder={sortOrder}
      />

      <ProductForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditProduct(null);
        }}
        onSaved={handleSaved}
        editId={editProduct?.id}
        initialValues={editProduct?.values}
      />
    </div>
  );
}
