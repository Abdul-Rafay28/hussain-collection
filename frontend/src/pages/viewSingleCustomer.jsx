import { useLocation, useNavigate, useParams } from 'react-router';
import '../styles/viewSingleCustomer.css';
import { useEffect, useState } from 'react';
import { apiFetch } from '../config/api';

const formatDateOnly = (value) => {
    if (!value) return '-';

    const datePart = String(value).split('T')[0];
    const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return String(value);

    const [, year, month, day] = match;
    const monthName = new Date(Number(year), Number(month) - 1, 1)
        .toLocaleDateString('en-US', { month: 'long' });

    return `${Number(day)}-${monthName}-${year}`;
};

const formatDisplayName = (value) => String(value || '')
    .trim()
    .toLocaleLowerCase()
    .replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toLocaleUpperCase());

function ViewSingleCustomer() {

    const [data, setData] = useState([]);
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [deletingOrderId, setDeletingOrderId] = useState(null);
    const [confirmingOrderId, setConfirmingOrderId] = useState(null);
    const [isDeletingCustomer, setIsDeletingCustomer] = useState(false);
    const [confirmingCustomerDelete, setConfirmingCustomerDelete] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const cameFromOrders = location.state?.from === 'orders';
    const backDestination = cameFromOrders ? '/orders' : '/customers';
    const backLabel = cameFromOrders ? 'Back to Orders' : 'Back to Customers';

    const { customerId } = useParams();

    useEffect(() => {
        getCustomerData();
    }, [])

    useEffect(() => {
        const incomingMessage = location.state?.orderActionMessage;

        if (!incomingMessage) return;

        setSuccessMessage(incomingMessage);
        navigate(location.pathname, {
            replace: true,
            state: location.state?.from ? { from: location.state.from } : null,
        });
    }, [location.pathname, location.state, navigate]);

    useEffect(() => {
        if (!successMessage) return undefined;

        const timer = setTimeout(() => {
            setSuccessMessage('');
        }, 5000);

        return () => clearTimeout(timer);
    }, [successMessage]);

    const getCustomerData = async () => {
        const result = await apiFetch("/customer/" + customerId, {
            method: 'GET',
        });
        const res = await result.json();
        if (res.success) {
            setData(res.data);
            return;
        } else {
            setError(res.message)
        }
    }

    const handleDeleteOrder = async (orderId) => {
        setDeleteError('');
        setSuccessMessage('');
        setDeletingOrderId(orderId);

        try {
            const result = await apiFetch(`/order/deleteOrder/${orderId}`, {
                method: 'DELETE',
            });
            const res = await result.json();

            if (!res.success) {
                setDeleteError(res.message || 'Unable to delete this order.');
                return;
            }

            await getCustomerData();
            setSuccessMessage(res.message || 'Order deleted successfully.');
        } catch (requestError) {
            console.error(requestError);
            setDeleteError('Unable to delete this order. Please try again.');
        } finally {
            setDeletingOrderId(null);
        }
    };

    const confirmDeleteOrder = () => {
        const orderId = confirmingOrderId;
        setConfirmingOrderId(null);
        handleDeleteOrder(orderId);
    };

    const handleDeleteCustomer = async () => {
        if (isDeletingCustomer) return;

        setConfirmingCustomerDelete(false);
        setDeleteError('');
        setSuccessMessage('');
        setIsDeletingCustomer(true);

        try {
            const result = await apiFetch(`/customer/delete/${customerId}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            const res = await result.json();

            if (!res.success) {
                setDeleteError(res.message || 'Unable to delete customer. Please try again.');
                return;
            }

            setSuccessMessage('Customer and all related orders deleted successfully.');
            await new Promise((resolve) => setTimeout(resolve, 900));
            navigate('/customers');
        } catch (requestError) {
            console.error(requestError);
            setDeleteError('Unable to delete customer. Please try again.');
        } finally {
            setIsDeletingCustomer(false);
        }
    };

    return (
        <main className="single-customer-page">
            {(successMessage || deleteError) && (
                <div className="order-workspace-toast-wrap" aria-live="polite">
                    {successMessage && (
                        <div className="order-workspace-toast order-workspace-toast--success" role="status">
                            <span className="order-workspace-toast__icon" aria-hidden="true">&#10003;</span>
                            <span className="order-workspace-toast__content">
                                <strong>Success</strong>
                                <span>{successMessage}</span>
                            </span>
                        </div>
                    )}

                    {deleteError && (
                        <div className="order-workspace-toast order-workspace-toast--error" role="alert">
                            <span className="order-workspace-toast__icon" aria-hidden="true">!</span>
                            <span className="order-workspace-toast__content">
                                <strong>Delete failed</strong>
                                <span>{deleteError}</span>
                            </span>
                        </div>
                    )}
                </div>
            )}

            {confirmingOrderId !== null && (
                <div className="delete-order-modal" role="presentation">
                    <section
                        className="delete-order-modal__panel"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-order-title"
                        aria-describedby="delete-order-description"
                    >
                        <span className="delete-order-modal__mark" aria-hidden="true">!</span>
                        <div className="delete-order-modal__content">
                            <span className="delete-order-modal__eyebrow">Delete Order</span>
                            <h2 id="delete-order-title">Are you sure you want to delete this order?</h2>
                            <p id="delete-order-description">
                                This action will permanently remove the selected order and its records.
                            </p>
                        </div>
                        <footer className="delete-order-modal__actions">
                            <button
                                className="delete-order-modal__cancel"
                                type="button"
                                onClick={() => setConfirmingOrderId(null)}
                            >
                                Cancel
                            </button>
                            <button
                                className="delete-order-modal__confirm"
                                type="button"
                                onClick={confirmDeleteOrder}
                            >
                                Delete Order
                            </button>
                        </footer>
                    </section>
                </div>
            )}

            {confirmingCustomerDelete && (
                <div className="delete-order-modal" role="presentation">
                    <section
                        className="delete-order-modal__panel"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-customer-title"
                        aria-describedby="delete-customer-description"
                    >
                        <span className="delete-order-modal__mark" aria-hidden="true">!</span>
                        <div className="delete-order-modal__content">
                            <span className="delete-order-modal__eyebrow">Delete Customer</span>
                            <h2 id="delete-customer-title">
                                Are you sure you want to permanently delete this customer and all related orders?
                            </h2>
                            <p id="delete-customer-description">
                                {formatDisplayName(`${data.firstName || ''} ${data.lastName || ''}`)} and all {data.orders?.length || 0} related orders will be permanently deleted. This action cannot be undone.
                            </p>
                        </div>
                        <footer className="delete-order-modal__actions">
                            <button
                                className="delete-order-modal__cancel"
                                type="button"
                                onClick={() => setConfirmingCustomerDelete(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="delete-order-modal__confirm"
                                type="button"
                                onClick={handleDeleteCustomer}
                                disabled={isDeletingCustomer}
                            >
                                {isDeletingCustomer ? 'Deleting Customer...' : 'Delete Customer'}
                            </button>
                        </footer>
                    </section>
                </div>
            )}

            <section className="single-customer-shell" aria-label="Customer profile">
                <header className="single-customer-header">
                    <div className="single-customer-header__brand">
                        <img
                            className="single-customer-header__logo"
                            src="/hussain-logo-v2.svg"
                            alt="Hussain Collection logo"
                        />
                        <div>
                            <h1 className="software-brand-heading">
                                <span className="software-brand-heading__hussain">Hussain</span>{' '}
                                <span className="software-brand-heading__collection">Collection</span>
                            </h1>
                            <p className="single-customer-header__title">Customer Profile</p>
                            <p className="single-customer-header__subtitle">
                                Customer details, orders, measurements and payment records
                            </p>
                        </div>
                    </div>

                    <div className="single-customer-header__actions">
                        <button
                            className="single-customer-back"
                            type="button"
                            onClick={() => navigate(`/customers/${customerId}/orders/new`)}
                        >
                            Add New Order
                        </button>

                        <button onClick={() => navigate(backDestination)} className="single-customer-back" type="button">
                            {backLabel}
                        </button>
                    </div>
                </header>

                {isLoading && (
                    <section className="single-customer-state single-customer-state--loading">
                        <span />
                        <span />
                        <span />
                        <p>Loading customer details...</p>
                    </section>
                )}

                {error && (
                    <section className="single-customer-state single-customer-state--error" role="alert">
                        <strong>Unable to load customer details</strong>
                        <p>{error}</p>
                    </section>
                )}

                {!isLoading && !error && (
                    <>
                        <section className="customer-profile-card">
                            <div className="customer-profile-card__main">
                                <span className="customer-profile-card__label">Customer</span>
                                <h2>
                                    {formatDisplayName(`${data.firstName || ''} ${data.lastName || ''}`)}
                                </h2>
                                <span className="customer-profile-card__code">{data.customerCode}</span>
                            </div>

                            <dl className={`customer-profile-grid${(data.address?.length || 0) > 28 ? ' customer-profile-grid--wide-address' : ''}`}>
                                <div>
                                    <dt>Customer ID</dt>
                                    <dd>{data.customerCode}</dd>
                                </div>
                                <div>
                                    <dt>Phone</dt>
                                    <dd>{data.phone}</dd>
                                </div>
                                <div>
                                    <dt>Address</dt>
                                    <dd>{data.address}</dd>
                                </div>
                                <div>
                                    <dt>City</dt>
                                    <dd>{data.city}</dd>
                                </div>
                                <div>
                                    <dt>Total Orders</dt>
                                    <dd>{data.orders?.length}</dd>
                                </div>
                                <div>
                                    <dt>Created At</dt>
                                    <dd>{formatDateOnly(data.createdAt)}</dd>
                                </div>
                            </dl>

                            <div className="customer-profile-card__actions">
                                <button
                                    className="customer-profile-card__delete"
                                    type="button"
                                    onClick={() => setConfirmingCustomerDelete(true)}
                                    disabled={isDeletingCustomer}
                                >
                                    {isDeletingCustomer ? 'Deleting Customer...' : 'Delete Customer'}
                                </button>
                            </div>
                        </section>

                        <section className="single-orders-section" aria-label="Orders history">
                            <div className="single-orders-section__heading">
                                <span>Customer Records</span>
                                <h2>Orders History</h2>
                            </div>

                            {data.orders?.length ? (
                                <div className="single-orders-list">
                                    {data.orders.map((order, index) => (
                                        <article className="single-order-card" key={order.id}>
                                            <div className="single-order-card__top">
                                                <div>
                                                    <span className="single-order-card__number">Order #{index + 1}</span>
                                                    <h3>{order.dressType}</h3>
                                                </div>
                                                <span className="single-order-card__status">{order.status}</span>
                                            </div>

                                            <dl className="single-order-summary">
                                                <div>
                                                    <dt>Quantity</dt>
                                                    <dd>{order.quantity}</dd>
                                                </div>
                                                <div>
                                                    <dt>Fabric Color</dt>
                                                    <dd>{order.fabricColor}</dd>
                                                </div>
                                                <div>
                                                    <dt>Delivery Date</dt>
                                                    <dd>{formatDateOnly(order.deliveryDate)}</dd>
                                                </div>
                                                <div>
                                                    <dt>Created At</dt>
                                                    <dd>{formatDateOnly(order.createdAt || order.measurement?.createdAt)}</dd>
                                                </div>
                                            </dl>

                                            <div className="single-order-panels">
                                                <section className="single-order-box single-order-box--payment">
                                                    <h4>Payment</h4>
                                                    <dl>
                                                        <div>
                                                            <dt>Total Amount</dt>
                                                            <dd>{order.payment?.totalAmount}</dd>
                                                        </div>
                                                        <div>
                                                            <dt>Advance Amount</dt>
                                                            <dd>{order.payment?.advanceAmount}</dd>
                                                        </div>
                                                        <div>
                                                            <dt>Remaining Amount</dt>
                                                            <dd>{order.payment?.remainingAmount}</dd>
                                                        </div>
                                                        <div>
                                                            <dt>Payment Status</dt>
                                                            <dd>{order.payment?.paymentStatus}</dd>
                                                        </div>
                                                    </dl>
                                                </section>

                                                <section className="single-order-box single-order-box--measurements">
                                                    <h4>Measurements</h4>
                                                    <dl className="single-measurement-grid">
                                                        {Object.entries(order.measurement || {})
                                                            .filter(([key]) => !['id', 'orderId', 'extraMeasurementNotes'].includes(key))
                                                            .map(([key, value]) => (
                                                                <div key={key}>
                                                                    <dt>
                                                                        {key === 'createdAt'
                                                                            ? 'Created At'
                                                                            : key === 'updatedAt'
                                                                                ? 'Updated At'
                                                                                : key}
                                                                    </dt>
                                                                    <dd>
                                                                        {key === 'createdAt' || key === 'updatedAt'
                                                                            ? formatDateOnly(value)
                                                                            : value || '-'}
                                                                    </dd>
                                                                </div>
                                                            ))}
                                                    </dl>
                                                </section>
                                            </div>

                                            <section className="single-order-notes">
                                                <div>
                                                    <h4>Design Instructions</h4>
                                                    <p>{order.designInstructions}</p>
                                                </div>
                                                <div>
                                                    <h4>Extra Measurement Notes</h4>
                                                    <p>{order.measurement?.extraMeasurementNotes}</p>
                                                </div>
                                            </section>

                                            <footer className="single-order-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(
                                                        `/customers/${customerId}/orders/${order.id}/measurement-receipt`,
                                                        { state: { customer: data, order } }
                                                    )}
                                                >
                                                    Measurement Receipt
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/orders/${order.id}/customer-receipt`)}
                                                >
                                                    Customer Receipt
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/customers/${customerId}/orders/${order.id}/edit`)}
                                                    type="button"
                                                >
                                                    Edit Order
                                                </button>
                                                <button
                                                    className="single-order-actions__danger"
                                                    type="button"
                                                    onClick={() => setConfirmingOrderId(order.id)}
                                                    disabled={deletingOrderId === order.id}
                                                >
                                                    {deletingOrderId === order.id ? 'Deleting...' : 'Delete Order'}
                                                </button>
                                            </footer>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div className="single-customer-state single-customer-state--empty">
                                    <strong>No orders found for this customer.</strong>
                                    <p>Orders will appear here once available.</p>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </section>
        </main>
    );
}

export default ViewSingleCustomer;
