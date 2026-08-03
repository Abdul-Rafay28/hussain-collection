import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { LuClipboardList } from 'react-icons/lu';
import { apiFetch } from '../config/api';
import '../styles/viewOrders.css';

const formatDate = (value) => {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === '') return '-';
  return value;
};

const formatStatus = (value) => displayValue(value).toString().replaceAll('_', ' ');

const INITIAL_VISIBLE_ORDERS = 6;
const VISIBLE_ORDER_BATCH = 5;

function ViewOrders() {
  const navigate = useNavigate();
  const [orderGroups, setOrderGroups] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleOrderCount, setVisibleOrderCount] = useState(INITIAL_VISIBLE_ORDERS);
  const lazyLoadRef = useRef(null);
  const limit = 20;

  const ordersOnCurrentPage = orderGroups.reduce(
    (total, group) => total + (Array.isArray(group.orders) ? group.orders.length : 0),
    0,
  );

  let remainingVisibleOrders = visibleOrderCount;
  const visibleOrderGroups = orderGroups.reduce((groups, group) => {
    if (remainingVisibleOrders <= 0) return groups;

    const groupOrders = Array.isArray(group.orders) ? group.orders : [];
    const visibleOrders = groupOrders.slice(0, remainingVisibleOrders);

    if (visibleOrders.length > 0) {
      groups.push({
        ...group,
        orders: visibleOrders,
        totalOrdersInGroup: groupOrders.length,
      });
      remainingVisibleOrders -= visibleOrders.length;
    }

    return groups;
  }, []);

  const hasMoreVisibleOrders = visibleOrderCount < ordersOnCurrentPage;

  useEffect(() => {
    const controller = new AbortController();
    setVisibleOrderCount(INITIAL_VISIBLE_ORDERS);

    const getOrders = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await apiFetch(`/orders?page=${page}&limit=${limit}`, {
          method: 'GET',
          signal: controller.signal,
        });
        const res = await response.json();

        if (!response.ok || !res.success) {
          throw new Error(res.message || 'Unable to load orders');
        }

        setOrderGroups(res.data?.orderGroups || []);
        setTotalOrders(res.data?.totalOrders || 0);
        setPagination(res.data?.pagination || null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load orders. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    getOrders();

    return () => controller.abort();
  }, [page]);

  useEffect(() => {
    const sentinel = lazyLoadRef.current;

    if (isLoading || error || !hasMoreVisibleOrders || !sentinel) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        setVisibleOrderCount((currentCount) => (
          Math.min(currentCount + VISIBLE_ORDER_BATCH, ordersOnCurrentPage)
        ));
      },
      { rootMargin: '220px 0px' },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [error, hasMoreVisibleOrders, isLoading, ordersOnCurrentPage]);

  return (
    <main className="view-orders-page">
      <section className="view-orders-shell" aria-label="View all orders">
        <header className="view-orders-header">
          <div className="view-orders-header__brand">
            <img
              className="view-orders-header__logo"
              src="/hussain-logo-v2.svg"
              alt="Hussain Collection logo"
            />

            <div>
              <h1 className="software-brand-heading">
                <span className="software-brand-heading__hussain">Hussain</span>{' '}
                <span className="software-brand-heading__collection">Collection</span>
              </h1>
              <p className="view-orders-header__eyebrow">View Orders</p>
              <p>Review customer and order records in one clean view.</p>
            </div>
          </div>

          <div className="view-orders-header__actions">
            <div className="view-orders-total" aria-label={`${totalOrders} total orders`}>
              <LuClipboardList aria-hidden="true" />
              <span>
                <strong>Total Orders {totalOrders}</strong>
                
              </span>
            </div>

            <button type="button" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </header>

        <section className='view-orders-content' aria-live='polite'>
          {isLoading && (
            <div className="view-orders-state view-orders-state--loading">
              <span />
              <span />
              <span />
              <p>Loading order records...</p>
            </div>
          )}

          {!isLoading && error && (
            <div className="view-orders-state view-orders-state--error" role="alert">
              <strong>Unable to load orders</strong>
              <p>{error}</p>
            </div>
          )}

          {!isLoading && !error && orderGroups.length === 0 && (
            <div className="view-orders-state">
              <strong>No orders found</strong>
              <p>New order records will appear here.</p>
            </div>
          )}

          {!isLoading && !error && visibleOrderGroups.map((group) => (
            <section className="customer-order-group" key={group.customerId}>
              <header className="customer-order-group__header">
                <div className="customer-order-group__identity">
                  <div>
                    <span>Customer ID</span>
                    <h2>{group.customerCode}</h2>
                  </div>
                  <div>
                    <span>Customer Name</span>
                    <h2>{[group.firstName, group.lastName].filter(Boolean).join(' ') || '-'}</h2>
                  </div>
                </div>
                <p>
                  {group.totalOrdersInGroup}{' '}
                  {group.totalOrdersInGroup === 1 ? 'Order' : 'Orders'}
                </p>
              </header>

              <div className="customer-order-group__orders">
                {group.orders.map((order) => {
                  const statusClass = String(order.status || 'unknown')
                    .toLowerCase()
                    .replaceAll('_', '-');

                  return (
                    <div
                      className='view-order-card-link'
                      key={order.id}
                      role='link'
                      tabIndex={0}
                      onClick={() => navigate(`/customers/${group.customerId}`, {
                        state: { from: 'orders' },
                      })}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          navigate(`/customers/${group.customerId}`, {
                            state: { from: 'orders' },
                          });
                        }
                      }}
                    >
                    <article className="view-order-card" key={order.id}>
                      <header className="view-order-card__header view-order-card__status-only">
                        <span className={`view-order-status view-order-status--${statusClass}`}>
                          {formatStatus(order.status)}
                        </span>
                      </header>

                      <dl className="view-order-details">
                        <div><dt>Dress Type</dt><dd>{displayValue(order.dressType)}</dd></div>
                        <div><dt>Quantity</dt><dd>{displayValue(order.quantity)}</dd></div>
                        <div><dt>Fabric Color</dt><dd>{displayValue(order.fabricColor)}</dd></div>
                        <div><dt>Delivery Date</dt><dd>{formatDate(order.deliveryDate)}</dd></div>
                        <div><dt>Created At</dt><dd>{formatDate(order.createdAt)}</dd></div>
                        <div><dt>Updated At</dt><dd>{formatDate(order.updatedAt)}</dd></div>
                      </dl>

                      <section className="view-order-payment-section">
                        <h4>Payment Details</h4>
                        <dl className="view-order-payment">
                          <div><dt>Total Amount</dt><dd>{displayValue(order.payment?.totalAmount)}</dd></div>
                          <div><dt>Advance Amount</dt><dd>{displayValue(order.payment?.advanceAmount)}</dd></div>
                          <div><dt>Remaining Amount</dt><dd>{displayValue(order.payment?.remainingAmount)}</dd></div>
                          <div><dt>Payment Status</dt><dd>{formatStatus(order.payment?.paymentStatus)}</dd></div>
                        </dl>
                      </section>
                    </article>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {!isLoading && !error && hasMoreVisibleOrders && (
            <div className="view-orders-lazy-sentinel" ref={lazyLoadRef} aria-live="polite">
              <span aria-hidden="true" />
              <p>Loading more orders...</p>
            </div>
          )}
        </section>

        {!isLoading && !error && orderGroups.length > 0 && !hasMoreVisibleOrders && (
          <footer className="view-orders-pagination" aria-label="Order pagination">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination?.currentPage || page} of {pagination?.totalPages || 1}
            </span>

            <button
              type="button"
              disabled={!pagination || page >= pagination.totalPages}
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </footer>
        )}
      </section>
    </main>
  );
}

export default ViewOrders;
