import { Modal, Form, Input, InputNumber, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import { createProduct, updateProduct } from '../../api/products';
import { getCategories } from '../../api/categories';
import type { ProductRequest } from '../../types/product';
import type { CategoryResponse } from '../../types/category';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editId?: number | null;
  initialValues?: ProductRequest;
}

export default function ProductForm({ open, onClose, onSaved, editId, initialValues }: Props) {
  const [form] = Form.useForm<ProductRequest>();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);

  useEffect(() => {
    if (open) {
      getCategories().then(setCategories).catch(() => {});
      if (initialValues) {
        form.setFieldsValue(initialValues);
      } else {
        form.resetFields();
      }
    }
  }, [open, initialValues, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (editId) {
        await updateProduct(editId, values);
        message.success('Producto actualizado');
      } else {
        await createProduct(values);
        message.success('Producto creado');
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'errorFields' in err) return;
      message.error(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={editId ? 'Editar Producto' : 'Nuevo Producto'}
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={loading}
      okText={editId ? 'Actualizar' : 'Crear'}
      destroyOnClose
      width={600}
    >
      <Form form={form} layout="vertical" initialValues={initialValues}>
        <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'Obligatorio' }]}>
          <Input />
        </Form.Item>

        <Form.Item name="description" label="Descripción">
          <Input.TextArea rows={2} />
        </Form.Item>

        <Form.Item name="price" label="Precio" rules={[{ required: true, message: 'Obligatorio' }]}>
          <InputNumber min={0.01} step={0.01} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="stock" label="Stock" rules={[{ required: true, message: 'Obligatorio' }]}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="stockMin"
          label="Stock Mínimo"
          dependencies={['stock']}
          rules={[
            { required: true, message: 'Obligatorio' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                const stock = getFieldValue('stock');
                if (value == null) return Promise.resolve();
                if (stock != null && value > stock) {
                  return Promise.reject(new Error('Stock mínimo no puede superar al stock actual'));
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="categoryIds"
          label="Categorías"
          rules={[{ required: true, message: 'Selecciona al menos una', type: 'array', min: 1 }]}
        >
          <Select
            mode="multiple"
            placeholder="Seleccionar categorías"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
