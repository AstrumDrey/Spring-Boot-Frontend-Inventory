import { useState, useCallback } from 'react';
import { Layout, Menu, Typography, Space, Breadcrumb, Input } from 'antd';
import {
  DashboardOutlined,
  ShopOutlined,
  AppstoreOutlined,
  WarningOutlined,
  GithubOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import LowStockBell from './LowStockBell';

const { Header, Sider, Content, Footer } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/products', icon: <ShopOutlined />, label: 'Productos' },
  { key: '/categories', icon: <AppstoreOutlined />, label: 'Categorías' },
  { key: '/low-stock', icon: <WarningOutlined />, label: 'Stock Bajo' },
];

const breadcrumbMap: Record<string, string> = {
  '/': 'Dashboard',
  '/products': 'Productos',
  '/categories': 'Categorías',
  '/low-stock': 'Stock Bajo',
};

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = '/' + location.pathname.split('/')[1];
  const currentBreadcrumb = breadcrumbMap[selectedKey] || 'Dashboard';

  const handleGlobalSearch = useCallback(
    (value: string) => {
      if (value.trim()) {
        navigate(`/products?q=${encodeURIComponent(value.trim())}`);
      } else {
        navigate('/products');
      }
    },
    [navigate]
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        collapsedWidth={64}
        theme="dark"
        style={{
          background: 'var(--sidebar-bg, #001529)',
          borderRight: '1px solid var(--border-color, #f0f0f0)',
          overflow: 'hidden',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            height: 64,
            padding: collapsed ? 0 : '0 16px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {!collapsed && (
            <Typography.Title
              level={4}
              style={{ margin: 0, color: 'var(--sidebar-text, #fff)', whiteSpace: 'nowrap' }}
            >
              Inventario
            </Typography.Title>
          )}
          <Space
            style={{ cursor: 'pointer', color: 'var(--sidebar-text, #fff)', fontSize: 18 }}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </Space>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{
            background: 'transparent',
            borderRight: 'none',
            marginTop: 8,
          }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 64 : 220, transition: 'margin-left 0.2s' }}>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            background: 'var(--header-bg, #001529)',
            borderBottom: '1px solid var(--border-color, #f0f0f0)',
            height: 64,
            position: 'sticky',
            top: 0,
            zIndex: 99,
            gap: 16,
          }}
        >
          <Breadcrumb
            separator={<span style={{ color: 'var(--header-text, #fff)', opacity: 0.5 }}>›</span>}
            items={[
              { title: <span style={{ color: 'var(--header-text, #fff)', opacity: 0.65 }}>Inicio</span> },
              { title: <span style={{ color: 'var(--header-text, #fff)' }}>{currentBreadcrumb}</span> },
            ]}
          />

          <Input.Search
            placeholder="Buscar productos..."
            prefix={<SearchOutlined style={{ color: 'rgba(255,255,255,0.45)' }} />}
            onSearch={handleGlobalSearch}
            enterButton
            allowClear
            style={{ maxWidth: 360 }}
            aria-label="Buscar productos"
          />

          <Space>
            <LowStockBell />
            <ThemeToggle />
          </Space>
        </Header>

        <Content
          style={{
            padding: '24px 28px',
            maxWidth: 1400,
            width: '100%',
            margin: '0 auto',
            minHeight: 'calc(100vh - 64px - 48px)',
          }}
        >
          <Outlet />
        </Content>

        <Footer style={{ textAlign: 'center', color: 'var(--text-secondary, #999)', height: 48 }}>
          <Space>
            <GithubOutlined /> Inventario App &copy; {new Date().getFullYear()}
          </Space>
        </Footer>
      </Layout>
    </Layout>
  );
}
