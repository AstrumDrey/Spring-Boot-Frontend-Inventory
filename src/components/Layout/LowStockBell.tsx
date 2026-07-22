import { useState, useEffect, useCallback } from 'react';
import { Badge, Tooltip } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getLowStockCount } from '../../api/products';

const POLL_INTERVAL = 30000;

export default function LowStockBell() {
  const [count, setCount] = useState<number | null>(null);
  const navigate = useNavigate();

  const fetchCount = useCallback(async () => {
    try {
      const c = await getLowStockCount();
      setCount(c);
    } catch {
      setCount(null);
    }
  }, []);

  useEffect(() => {
    fetchCount();
    const id = setInterval(fetchCount, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchCount]);

  const tooltip =
    count === null
      ? 'Cargando...'
      : count > 0
        ? `${count} producto${count !== 1 ? 's' : ''} necesita${count !== 1 ? 'n' : ''} reabastecimiento`
        : 'Stock saludable';

  return (
    <Tooltip title={tooltip}>
      <Badge count={count} size="small" offset={[-2, 2]} showZero={false} color="#e86868">
        <BellOutlined
          onClick={() => navigate('/low-stock')}
          style={{
            fontSize: 18,
            color: 'var(--header-text, #fff)',
            cursor: 'pointer',
            opacity: count && count > 0 ? 1 : 0.65,
          }}
        />
      </Badge>
    </Tooltip>
  );
}