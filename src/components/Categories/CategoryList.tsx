import { Table, Button, Space, Modal, Input, Form, message, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { createCategory, updateCategory, deleteCategory } from '../../api/categories';
import type { CategoryResponse } from '../../types/category';

interface Props {
  categories: CategoryResponse[];
  loading: boolean;
  onChanged: () => void;
}

export default function CategoryList({ categories, loading, onChanged }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryResponse | null>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryResponse) => {
    setEditing(cat);
    form.setFieldsValue({ name: cat.name });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const { name } = await form.validateFields();
      setSubmitting(true);
      if (editing) {
        await updateCategory(editing.id, { name });
        message.success('Categoría actualizada');
      } else {
        await createCategory({ name });
        message.success('Categoría creada');
      }
      setModalOpen(false);
      onChanged();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'errorFields' in err) return;
      message.error(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteCategory(id);
      message.success('Categoría eliminada');
      onChanged();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  const columns = [
    {
      title: '#',
      key: 'rowNumber',
      width: 50,
      render: (_: unknown, __: unknown, index: number) => index + 1,
    },
    { title: 'Nombre', dataIndex: 'name', key: 'name', render: (name: string) => <strong>{name}</strong> },
    {
      title: 'Productos',
      dataIndex: 'productCount',
      key: 'productCount',
      width: 100,
      align: 'center' as const,
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 120,
      render: (_: unknown, record: CategoryResponse) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} aria-label={`Editar ${record.name}`} />
          <Popconfirm title="¿Eliminar categoría?" onConfirm={() => handleDelete(record.id)} okText="Sí" cancelText="No">
            <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Eliminar ${record.name}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} aria-label="Nueva Categoría">
          Nueva Categoría
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={categories}
        rowKey="id"
        loading={loading}
        pagination={false}
        locale={{ emptyText: 'No hay categorías' }}
        aria-label="Listado de categorías"
      />

      <Modal
        title={editing ? 'Editar Categoría' : 'Nueva Categoría'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={submitting}
        okText={editing ? 'Actualizar' : 'Crear'}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'Obligatorio' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
