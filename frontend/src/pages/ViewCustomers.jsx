import { useEffect, useState } from 'react';
import '../styles/viewCustomers.css';
import { useNavigate } from 'react-router';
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

function ViewCustomers() {
    const [error, setError] = useState('')
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [search, setSearch] = useState('')
    const limit = 20;
    const navigate = useNavigate()

    useEffect(() => {
        getCustomersData()
    }, [page, search])

    const getCustomersData = async () => {
        setIsLoading(true)
        const result = await apiFetch(`/customers?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`,{
            method: 'GET',
        });

        const res = await result.json();
        if (res.success) {
            setData(res.data.customers)
            setPagination(res.data.pagination)
            setIsLoading(false)
            return
        } else {
            setError(res.message)
        }
    }

    return (
        <main className="view-customers-page">
            <section className="view-customers-shell" aria-label="View customers">
                <header className="view-customers-header">
                    <div className="view-customers-header__brand">
                        <img
                            className="view-customers-header__logo"
                            src="/hussain-logo-v2.svg"
                            alt="Hussain Collection logo"
                        />

                        <div>
                            <h1 className="software-brand-heading">
                                <span className="software-brand-heading__hussain">Hussain</span>{' '}
                                <span className="software-brand-heading__collection">Collection</span>
                            </h1>
                            <p className="view-customers-header__eyebrow">
                                View Customers
                            </p>
                            <p>
                                Search and manage customer records, orders and contact details.
                            </p>
                        </div>
                    </div>

                    <div className="view-customers-header__controls">
                        <label className="view-customers-header-search">
                            <span>Search Customers</span>

                            <input
                                type="search"
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Customer Phone Number..."
                            />
                        </label>

                        <div className="view-customers-header__action">
                            <button
                                onClick={() => navigate("/dashboard")}
                                className="single-customer-back"
                                type="button"
                            >
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                </header>

                <section className="view-customers-content" aria-label="Customer list">
                    {isLoading && (
                        <div className="view-customers-state view-customers-state--loading">
                            <span className="view-customers-state__line" />
                            <span className="view-customers-state__line" />
                            <span className="view-customers-state__line" />
                            <p>Loading customer records...</p>
                        </div>
                    )}

                    {error && (
                        <div className="view-customers-state view-customers-state--error" role="alert">
                            <strong>Unable to load customers</strong>
                            <p>{error}</p>
                        </div>
                    )}

                    {!isLoading && !error && data.length === 0 && (
                        <div className="view-customers-state view-customers-state--empty">
                            <strong>No customers found</strong>
                            <p>Customer records will appear here once available.</p>
                        </div>
                    )}

                    {!isLoading && !error && data.length > 0 && (
                        <div className="view-customers-list">
                            {data.map((customer) => (
                                <article className="customer-row-card" key={customer.id}>
                                    <div className="customer-row-card__identity">
                                        <span className="customer-row-card__avatar" aria-hidden="true">
                                            {customer.firstName.charAt(0)}
                                            {customer.lastName.charAt(0)}
                                        </span>
                                        <div>
                                            <h2>
                                                {formatDisplayName(`${customer.firstName || ''} ${customer.lastName || ''}`)}
                                            </h2>
                                            <span>{customer.customerCode}</span>
                                        </div>
                                    </div>

                                    <dl className="customer-row-card__details">
                                        <div>
                                            <dt>Phone</dt>
                                            <dd>{customer.phone}</dd>
                                        </div>
                                        <div>
                                            <dt>Address</dt>
                                            <dd>{customer.address}</dd>
                                        </div>
                                        <div>
                                            <dt>City</dt>
                                            <dd>{customer.city}</dd>
                                        </div>
                                        <div>
                                            <dt>Created At</dt>
                                            <dd>{formatDateOnly(customer.createdAt)}</dd>
                                        </div>
                                    </dl>

                                    <button
                                        onClick={() => navigate(`/customer/${customer.id}`, {
                                            state: { from: 'customers' },
                                        })}
                                        className="customer-row-card__button"
                                        type="button"
                                    >
                                        View Customer
                                    </button>


                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <footer className="view-customers-pagination" aria-label="Customer pagination">
                    <button
                        type="button"
                        disabled={page === 1}
                        onClick={() => setPage((prev) => prev - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {pagination?.currentPage || page} of {pagination?.totalPages || 1}
                    </span>

                    <button
                        type="button"
                        disabled={pagination && page >= pagination.totalPages}
                        onClick={() => setPage((prev) => prev + 1)}
                    >
                        Next
                    </button>
                </footer>
            </section>
        </main>
    );
}

export default ViewCustomers;
