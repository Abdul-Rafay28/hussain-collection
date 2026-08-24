import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import OrderForm from '../components/OrderForm.jsx';
import { apiFetch } from '../config/api.js';

const emptyOrder = {
  dressType: '',
  quantity: '',
  fabricColor: '',
  designInstructions: '',
  status: 'PENDING',
  deliveryDate: '',
};



const emptyMeasurement = {
  length: '',
  shoulder: '',
  chest: '',
  waist: '',
  hip: '',
  sleeve: '',
  collar: '',
  armhole: '',
  cuff: '',
  trouserLength: '',
  bottomPancha: '',
  shalwarLength: '',
  kameezLength: '',
  thighs: '',
  fly: '',
  extraMeasurementNotes: '',
};

const emptyPayment = {
  totalAmount: '',
  advanceAmount: '',
  remainingAmount: '',
};

function AddExistingOrder() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [order, setOrder] = useState(emptyOrder);
  const [measurement, setMeasurement] = useState(emptyMeasurement);
  const [payment, setPayment] = useState(emptyPayment);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageError, setPageError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [message, setMessage] = useState('');
  const submissionLock = useRef(false);

  useEffect(() => {
    const getCustomer = async () => {
      setPageError('');
      setIsPageLoading(true);

      try {
        const result = await apiFetch(`/customer/${customerId}`, {
          method: 'GET',
        });
        const res = await result.json();

        if (!res.success) {
          setPageError(res.message || 'Unable to load customer details.');
          return;
        }

        setCustomer(res.data);
      } catch (error) {
        console.error(error);
        setPageError('Unable to load customer details. Please try again.');
      } finally {
        setIsPageLoading(false);
      }
    };

    getCustomer();
  }, [customerId]);

  useEffect(() => {
    if (!message) return undefined;

    const timer = setTimeout(() => {
      setMessage('');
    }, 5000);

    return () => clearTimeout(timer);
  }, [message]);

  const handleOrderChange = (event) => {
    const { name, value } = event.target;
    setOrder((current) => ({ ...current, [name]: value }));
    setSubmitError('');
  };

  const handleMeasurementChange = (event) => {
    const { name, value } = event.target;
    setMeasurement((current) => ({ ...current, [name]: value }));
    setSubmitError('');
  };

  const handlePaymentChange = (event) => {
    const { name, value } = event.target;
    setPayment((current) => ({ ...current, [name]: value }));
    setSubmitError('');
  };

  const clearOrderForm = () => {
    setOrder({ ...emptyOrder });
    setMeasurement({ ...emptyMeasurement });
    setPayment({ ...emptyPayment });
  };

  const submitOrder = async (action) => {
    if (submissionLock.current) return;

    submissionLock.current = true;
    setSubmitError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const result = await apiFetch('/existingCustomer-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerCode: customer.customerCode,
          order,
          measurement,
          payment,
        }),
      });
      const res = await result.json();

      if (!res.success) {
        setSubmitError(res.message || 'Unable to add this order.');
        return;
      }

      if (action === 'next') {
        clearOrderForm();
        setMessage('Order saved successfully. Add the next order now.');
        return;
      }

      if (action === 'view') {
        navigate(`/customers/${customerId}`, {
          state: {
            orderActionMessage: 'Order added successfully.',
          },
        });
      }
    } catch (error) {
      console.error(error);
      setSubmitError('Unable to add this order. Please try again.');
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  const handleAddExtraOrder = () => {
    submitOrder('next');
  };

  const handleSaveAndViewCustomer = (event) => {
    event.preventDefault();
    submitOrder('view');
  };

  return (
    <main className="order-workspace-page">
      {(submitError || message) && (
        <div className="order-workspace-toast-wrap" aria-live="polite">
          {submitError && (
            <div className="order-workspace-toast order-workspace-toast--error" role="alert">
              <span className="order-workspace-toast__icon" aria-hidden="true">!</span>
              <span className="order-workspace-toast__content">
                <strong>Request failed</strong>
                <span>{submitError}</span>
              </span>
            </div>
          )}

          {message && (
            <div className="order-workspace-toast order-workspace-toast--success" role="status">
              <span className="order-workspace-toast__icon" aria-hidden="true">&#10003;</span>
              <span className="order-workspace-toast__content">
                <strong>Success</strong>
                <span>{message}</span>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="order-workspace-shell">
        <header className="order-workspace-header">
          <div className="order-workspace-header__brand">
            <img src="/hussain-logo-v2.svg" alt="Hussain Collection logo" />
            <div>
              <h1 className="software-brand-heading">
                <span className="software-brand-heading__hussain">Hussain</span>{' '}
                <span className="software-brand-heading__collection">Collection</span>
              </h1>
              <p className="order-workspace-eyebrow">Add New Order</p>
              <p>Add a new tailoring order for this customer</p>
            </div>
          </div>
          <button
            className="order-workspace-back"
            type="button"
            onClick={() => navigate(`/customers/${customerId}`)}
          >
            <span aria-hidden="true">&#8592;</span>
            Back to Customer
          </button>
        </header>

        {isPageLoading && (
          <section className="order-workspace-state order-workspace-state--loading" role="status">
            <span className="order-workspace-state__spinner" aria-hidden="true" />
            <div>
              <strong>Loading customer details...</strong>
              <p>Please wait while the customer record is prepared.</p>
            </div>
          </section>
        )}

        {!isPageLoading && pageError && (
          <section className="order-workspace-state order-workspace-state--error" role="alert">
            <strong>Unable to load customer details</strong>
            <p>{pageError}</p>
          </section>
        )}

        {!isPageLoading && !pageError && customer && (
          <>
            <section className="order-summary-strip" aria-label="Customer summary">
              <div className="order-summary-strip__title">
                <span>Existing Customer</span>
                <strong className="order-summary-strip__customer-name">
                  {customer.firstName} {customer.lastName}
                </strong>
              </div>
              <dl>
                <div>
                  <dt>Customer ID</dt>
                  <dd className="order-summary-strip__customer-code">
                    {customer.customerCode}
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{customer.phone}</dd>
                </div>
              </dl>
            </section>

            <OrderForm
              mode="create"
              order={order}
              measurement={measurement}
              payment={payment}
              onOrderChange={handleOrderChange}
              onMeasurementChange={handleMeasurementChange}
              onPaymentChange={handlePaymentChange}
              onAddExtraOrder={handleAddExtraOrder}
              onSubmit={handleSaveAndViewCustomer}
              isLoading={isSubmitting}
            />
          </>
        )}
      </div>
    </main>
  );
}

export default AddExistingOrder;
