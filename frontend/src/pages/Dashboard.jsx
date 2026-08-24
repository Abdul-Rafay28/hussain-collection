import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  LuCalendarDays,
  LuChartNoAxesCombined,
  LuChevronRight,
  LuCircleCheck,
  LuClipboardList,
  LuClock3,
  LuList,
  LuLogOut,
  LuMenu,
  LuUsers,
  LuX,
} from 'react-icons/lu';
import '../styles/orderForm.css';
import { apiFetch } from '../config/api.js';
import ThemeToggle from '../components/ThemeToggle.jsx';

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const STATUS_META = {
  PENDING: { label: 'Pending', color: '#ff6a00' },
  IN_PROGRESS: { label: 'In Progress', color: '#e99a22' },
  READY: { label: 'Ready', color: '#d6b15e' },
  DELIVERED: { label: 'Delivered', color: '#5d9d68' },
  CANCELLED: { label: 'Cancelled', color: '#8f4038' },
};

const EMPTY_SUMMARY = {
  year: new Date().getFullYear(),
  totals: {
    customers: 0,
    orders: 0,
    pending: 0,
    delivered: 0,
  },
  monthlyOrders: MONTH_LABELS.map((_, index) => ({ month: index + 1, count: 0 })),
  orderStatus: Object.keys(STATUS_META).map((status) => ({ status, count: 0 })),
  latestOrders: [],
};

const numberFormatter = new Intl.NumberFormat('en-US');

function formatDate(value) {
  if (!value) return 'Not set';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not set';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function createSmoothPath(points) {
  if (!points.length) return '';

  return points.slice(1).reduce((path, point, index) => {
    const current = points[index];
    const previous = points[index - 1] || current;
    const next = points[index + 2] || point;
    const controlOneX = current.x + (point.x - previous.x) / 6;
    const controlOneY = current.y + (point.y - previous.y) / 6;
    const controlTwoX = point.x - (next.x - current.x) / 6;
    const controlTwoY = point.y - (next.y - current.y) / 6;

    return `${path} C ${controlOneX} ${controlOneY}, ${controlTwoX} ${controlTwoY}, ${point.x} ${point.y}`;
  }, `M ${points[0].x} ${points[0].y}`);
}

function StatCard({ icon: Icon, label, value, caption, isLoading }) {
  return (
    <article className='dashboard-stat-card'>
      <span className='dashboard-stat-card__icon' aria-hidden='true'>
        <Icon />
      </span>
      <div className='dashboard-stat-card__body'>
        <p>{label}</p>
        <strong className={isLoading ? 'dashboard-loading-value' : ''}>
          {isLoading ? '' : numberFormatter.format(value)}
        </strong>
        <small>{caption}</small>
      </div>
    </article>
  );
}

function MonthlyOrdersChart({ data }) {
  const chart = useMemo(() => {
    const counts = MONTH_LABELS.map((_, index) => (
      Number(data.find((item) => Number(item.month) === index + 1)?.count || 0)
    ));
    const highestValue = Math.max(...counts, 1);
    const axisMaximum = Math.max(25, Math.ceil(highestValue / 5) * 5);
    const left = 52;
    const right = 762;
    const top = 18;
    const bottom = 194;
    const step = (right - left) / (MONTH_LABELS.length - 1);
    const points = counts.map((count, index) => ({
      x: left + (step * index),
      y: bottom - ((count / axisMaximum) * (bottom - top)),
      count,
    }));
    const linePath = createSmoothPath(points);
    const areaPath = `${linePath} L ${points.at(-1).x} ${bottom} L ${points[0].x} ${bottom} Z`;
    const ticks = Array.from({ length: 6 }, (_, index) => {
      const ratio = index / 5;
      return {
        value: Math.round(axisMaximum * (1 - ratio)),
        y: top + ((bottom - top) * ratio),
      };
    });

    return { points, linePath, areaPath, ticks, bottom };
  }, [data]);

  return (
    <div className='dashboard-chart-scroll'>
      <svg
        className='dashboard-line-chart'
        viewBox='0 0 790 238'
        role='img'
        aria-label='Monthly orders overview chart'
      >
        <defs>
          <linearGradient id='dashboardAreaFill' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='#f97316' stopOpacity='0.48' />
            <stop offset='100%' stopColor='#f97316' stopOpacity='0.02' />
          </linearGradient>
          <filter id='dashboardLineGlow' x='-20%' y='-20%' width='140%' height='140%'>
            <feGaussianBlur stdDeviation='3' result='blur' />
            <feMerge>
              <feMergeNode in='blur' />
              <feMergeNode in='SourceGraphic' />
            </feMerge>
          </filter>
        </defs>

        {chart.ticks.map((tick) => (
          <g key={tick.y}>
            <line className='dashboard-chart-gridline' x1='52' x2='762' y1={tick.y} y2={tick.y} />
            <text className='dashboard-chart-axis' x='35' y={tick.y + 4} textAnchor='end'>
              {tick.value}
            </text>
          </g>
        ))}

        <path className='dashboard-chart-area' d={chart.areaPath} />
        <path className='dashboard-chart-line' d={chart.linePath} filter='url(#dashboardLineGlow)' />

        {chart.points.map((point, index) => (
          <g key={MONTH_LABELS[index]}>
            <circle className='dashboard-chart-point' cx={point.x} cy={point.y} r='4.5' />
            <title>{`${MONTH_LABELS[index]}: ${point.count} orders`}</title>
            <text
              className='dashboard-chart-month'
              x={point.x}
              y={chart.bottom + 28}
              textAnchor='middle'
            >
              {MONTH_LABELS[index]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function OrderStatusChart({ data, totalOrders }) {
  const visibleStatuses = data
    .map((item) => ({
      ...item,
      count: Number(item.count || 0),
      meta: STATUS_META[item.status] || { label: item.status, color: '#777' },
    }))
    .filter((item) => item.count > 0);

  let cursor = 0;
  const gradientSegments = visibleStatuses.map((item) => {
    const start = cursor;
    const share = totalOrders ? (item.count / totalOrders) * 100 : 0;
    cursor += share;
    return `${item.meta.color} ${start}% ${cursor}%`;
  });
  const donutBackground = gradientSegments.length
    ? `conic-gradient(${gradientSegments.join(', ')})`
    : 'conic-gradient(#2c2a28 0 100%)';

  return (
    <div className='dashboard-status-chart'>
      <div
        className='dashboard-status-chart__donut'
        style={{ background: donutBackground }}
        role='img'
        aria-label={`${totalOrders} total orders grouped by status`}
      >
        <div className='dashboard-status-chart__center'>
          <strong>{numberFormatter.format(totalOrders)}</strong>
          <span>Total</span>
        </div>
      </div>

      <div className='dashboard-status-chart__legend'>
        {(visibleStatuses.length ? visibleStatuses : data).map((item) => {
          const count = Number(item.count || 0);
          const meta = item.meta || STATUS_META[item.status] || { label: item.status, color: '#777' };
          const percentage = totalOrders ? ((count / totalOrders) * 100).toFixed(1) : '0.0';

          return (
            <div className='dashboard-status-legend-item' key={item.status}>
              <span style={{ backgroundColor: meta.color }} aria-hidden='true' />
              <p>
                <strong>{meta.label}</strong>
                <small>{numberFormatter.format(count)} ({percentage}%)</small>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        const result = await apiFetch('/dashboard/summary', {
          method: 'GET',
          signal: controller.signal,
        });
        const res = await result.json();

        if (!result.ok || !res.success) {
          throw new Error(res.message || 'Unable to load dashboard data.');
        }

        setSummary(res.data || EMPTY_SUMMARY);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to load dashboard data.');
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!error) return undefined;

    const timer = window.setTimeout(() => setError(''), 5000);
    return () => window.clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    if (!isSidebarOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsSidebarOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    const closeDrawerOnDesktop = () => {
      if (window.innerWidth > 920) setIsSidebarOpen(false);
    };

    window.addEventListener('resize', closeDrawerOnDesktop);
    return () => window.removeEventListener('resize', closeDrawerOnDesktop);
  }, []);

  const currentDay = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const currentDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const currentTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const navigateFromSidebar = (path) => {
    setIsSidebarOpen(false);
    navigate(path);
  };

  const logout = async () => {
    setIsSidebarOpen(false);
    setError('');

    try {
      const result = await apiFetch('/logoutUser', { method: 'POST' });
      const res = await result.json();

      if (res.success) {
        navigate('/login', {
          state: { logoutMessage: res.message || 'Logged out successfully.' },
        });
      } else {
        setError(res.message || 'Something went wrong. Please try again later.');
      }
    } catch (requestError) {
      console.error(requestError);
      setError('Unable to logout. Please try again later.');
    }
  };

  const stats = [
    {
      label: 'Total Customers',
      value: summary.totals.customers,
      caption: 'Customer records',
      icon: LuUsers,
    },
    {
      label: 'Total Orders',
      value: summary.totals.orders,
      caption: 'All tailoring orders',
      icon: LuClipboardList,
    },
    {
      label: 'Pending Orders',
      value: summary.totals.pending,
      caption: 'Waiting to progress',
      icon: LuClock3,
    },
    {
      label: 'Delivered Orders',
      value: summary.totals.delivered,
      caption: 'Successfully delivered',
      icon: LuCircleCheck,
    },
  ];

  return (
    <main className={`dashboard-page${isSidebarOpen ? ' dashboard-page--sidebar-open' : ''}`}>
      {error && (
        <div className='order-workspace-toast-wrap' aria-live='assertive'>
          <div className='order-workspace-toast order-workspace-toast--error' role='alert'>
            <span className='order-workspace-toast__icon' aria-hidden='true'>!</span>
            <span className='order-workspace-toast__content'>
              <strong>Dashboard notice</strong>
              <span>{error}</span>
            </span>
          </div>
        </div>
      )}

      <div className='dashboard-frame'>
        <aside className='sidebar' id='dashboard-sidebar' aria-label='Dashboard navigation'>
          <button
            className='sidebar__close-button'
            type='button'
            aria-label='Close navigation'
            onClick={() => setIsSidebarOpen(false)}
          >
            <LuX aria-hidden='true' />
          </button>

          <div className='sidebar__brand'>
            <div className='brand-logo brand-logo--light brand-logo--default'>
              <img className='brand-logo__image' src='/hussain-logo-v2.svg' alt='Hussain Collection logo' />
              <span className='brand-logo__text'>
                <strong>
                  <span>Hussain</span>
                  <em>Collection</em>
                </strong>
                <small>Tailoring Management Portal</small>
              </span>
            </div>
          </div>

          <nav className='sidebar__nav' aria-label='Management navigation'>
            <button onClick={() => navigateFromSidebar('/addCustomer/orders')} className='action-card' type='button'>
              <span className='action-card__mark'>AC</span>
              <span className='action-card__label'>Add Customer</span>
              <LuChevronRight className='action-card__arrow' aria-hidden='true' />
            </button>
            <button onClick={() => navigateFromSidebar('/Customers')} className='action-card' type='button'>
              <span className='action-card__mark'>VC</span>
              <span className='action-card__label'>View Customers</span>
              <LuChevronRight className='action-card__arrow' aria-hidden='true' />
            </button>
            <button onClick={() => navigateFromSidebar('/orders')} className='action-card' type='button'>
              <span className='action-card__mark'>VO</span>
              <span className='action-card__label'>View Orders</span>
              <LuChevronRight className='action-card__arrow' aria-hidden='true' />
            </button>
          </nav>

          <div className='sidebar__tailor-art' aria-hidden='true'>
            <img src='/dashboard-tailor.png' alt='' />
          </div>

          <button onClick={logout} className='sidebar__logout' type='button'>
            <span className='sidebar__logout-mark' aria-hidden='true'><LuLogOut /></span>
            <span>Logout</span>
          </button>
        </aside>

        <button
          className='dashboard-sidebar-backdrop'
          type='button'
          aria-label='Close navigation'
          tabIndex={isSidebarOpen ? 0 : -1}
          onClick={() => setIsSidebarOpen(false)}
        />

        <section className='dashboard-main' aria-label='Hussain Collection dashboard'>
          <div className='dashboard-content' aria-busy={isLoading}>
            <header className='dashboard-topbar'>
              <button
                className='dashboard-menu-toggle'
                type='button'
                aria-label='Open navigation'
                aria-controls='dashboard-sidebar'
                aria-expanded={isSidebarOpen}
                onClick={() => setIsSidebarOpen(true)}
              >
                <LuMenu aria-hidden='true' />
                <span>Menu</span>
              </button>

              <div className='dashboard-greeting'>
                <h1>
                  Welcome back,{' '}
                  <span className='software-brand-heading'>
                    <span className='software-brand-heading__hussain'>Hussain</span>{' '}
                    <span className='software-brand-heading__collection'>Collection</span>
                  </span>
                </h1>
                <p>Tailoring Management Portal</p>
              </div>

              <div className='dashboard-topbar__tools'>
                <ThemeToggle compact />
                <aside className='dashboard-datetime' aria-label='Current date and time'>
                  <LuCalendarDays className='dashboard-datetime__calendar' aria-hidden='true' />
                  <span className='dashboard-datetime__date'>
                    <strong>{currentDay}</strong>
                    <small>{currentDate}</small>
                  </span>
                  <span className='dashboard-datetime__divider' aria-hidden='true' />
                  <LuClock3 className='dashboard-datetime__clock' aria-hidden='true' />
                  <span className='dashboard-datetime__time'>{currentTime}</span>
                </aside>
              </div>
            </header>

            <section className='dashboard-stats' aria-label='Order and customer totals'>
              {stats.map((stat) => (
                <StatCard key={stat.label} {...stat} isLoading={isLoading} />
              ))}
            </section>

            <section className='dashboard-analytics'>
              <article className='dashboard-panel dashboard-panel--monthly'>
                <header className='dashboard-panel__header'>
                  <h2><LuChartNoAxesCombined aria-hidden='true' /> Monthly Orders Overview</h2>
                  <span>{summary.year}</span>
                </header>
                <MonthlyOrdersChart data={summary.monthlyOrders} />
              </article>

              <article className='dashboard-panel dashboard-panel--status'>
                <header className='dashboard-panel__header'>
                  <h2><LuClipboardList aria-hidden='true' /> Order Status</h2>
                </header>
                <OrderStatusChart data={summary.orderStatus} totalOrders={summary.totals.orders} />
              </article>
            </section>

            <section className='dashboard-panel dashboard-latest-orders'>
              <header className='dashboard-panel__header'>
                <h2><LuList aria-hidden='true' /> Latest Orders</h2>
                <span>Newest 6 records</span>
              </header>

              <div className='dashboard-orders-table-wrap'>
                <table className='dashboard-orders-table'>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer Name</th>
                      <th>Dress Type</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      Array.from({ length: 5 }, (_, index) => (
                        <tr className='dashboard-order-skeleton' key={index}>
                          <td colSpan='5'><span /></td>
                        </tr>
                      ))
                    ) : summary.latestOrders.length ? (
                      summary.latestOrders.map((order) => {
                        const status = STATUS_META[order.status] || {
                          label: order.status,
                          color: '#777',
                        };

                        return (
                          <tr key={order.id}>
                            <td data-label='Order ID'>ORD-{String(order.id).padStart(4, '0')}</td>
                            <td data-label='Customer'>
                              <button
                                className='dashboard-customer-link'
                                type='button'
                                onClick={() => navigate(`/customers/${order.customer.id}`)}
                              >
                                {order.customer.firstName} {order.customer.lastName}
                                <small>{order.customer.customerCode}</small>
                              </button>
                            </td>
                            <td data-label='Dress Type'>{order.dressType || 'Not specified'}</td>
                            <td data-label='Due Date'>{formatDate(order.deliveryDate)}</td>
                            <td data-label='Status'>
                              <span
                                className='dashboard-status-pill'
                                style={{ '--status-color': status.color }}
                              >
                                {status.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td className='dashboard-orders-empty' colSpan='5'>No orders found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
