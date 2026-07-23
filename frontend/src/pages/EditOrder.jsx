import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import OrderForm from '../components/OrderForm.jsx';
import { apiFetch } from '../config/api.js';

const initialOrderState = {
  dressType: '',
  quantity: '1',
  fabricColor: '',
  designInstructions: '',
  status: 'PENDING',
  deliveryDate: '',
};

const initialMeasurementState = {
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

const initialPaymentState = {
  totalAmount: '',
  advanceAmount: '',
};

const emptyError = {
  type: '',
  message: '',
};

const toInputValue = (value) => (value === null || value === undefined ? '' : String(value));

const toDateInputValue = (value) => {
  if (!value) return '';
  return String(value).split('T')[0];
};

function EditOrder() {
  const { customerId, orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(initialOrderState);
  const [measurement, setMeasurement] = useState(initialMeasurementState);
  const [payment, setPayment] = useState(initialPaymentState);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(emptyError);

  useEffect(() => {
    const getOrder = async () => {
      setError(emptyError);
      setIsLoading(true);

      try {
        const result = await apiFetch(`/singleOrder/${orderId}`, {
          method: 'GET',
        });
        const res = await result.json();

        if (!res.success) {
          setError({
            type: 'load',
            message: res.message || 'Unable to load order details.',
          });
          return;
        }

        const orderData = res.data;
        const measurementData = orderData.measurement || {};
        const paymentData = orderData.payment || {};

        setOrder({
          dressType: toInputValue(orderData.dressType),
          quantity: toInputValue(orderData.quantity),
          fabricColor: toInputValue(orderData.fabricColor),
          designInstructions: toInputValue(orderData.designInstructions),
          status: toInputValue(orderData.status) || 'PENDING',
          deliveryDate: toDateInputValue(orderData.deliveryDate),
        });

        setMeasurement({
          length: toInputValue(measurementData.length),
          shoulder: toInputValue(measurementData.shoulder),
          chest: toInputValue(measurementData.chest),
          waist: toInputValue(measurementData.waist),
          hip: toInputValue(measurementData.hip),
          sleeve: toInputValue(measurementData.sleeve),
          collar: toInputValue(measurementData.collar),
          armhole: toInputValue(measurementData.armhole),
          cuff: toInputValue(measurementData.cuff),
          trouserLength: toInputValue(measurementData.trouserLength),
          bottomPancha: toInputValue(measurementData.bottomPancha),
          shalwarLength: toInputValue(measurementData.shalwarLength),
          kameezLength: toInputValue(measurementData.kameezLength),
          thighs: toInputValue(measurementData.thighs),
          fly: toInputValue(measurementData.fly),
          extraMeasurementNotes: toInputValue(measurementData.extraMeasurementNotes),
        });

        setPayment({
          totalAmount: toInputValue(paymentData.totalAmount),
          advanceAmount: toInputValue(paymentData.advanceAmount),
        });
      } catch (requestError) {
        console.error(requestError);
        setError({
          type: 'load',
          message: 'Unable to load order details. Please try again.',
        });
      } finally {
        setIsLoading(false);
      }
    };

    getOrder();
  }, [orderId]);

  const clearSubmitError = () => {
    setError((current) => (current.type === 'submit' ? emptyError : current));
  };

  const handleOrderChange = (event) => {
    const { name, value } = event.target;
    setOrder((current) => ({ ...current, [name]: value }));
    clearSubmitError();
  };

  const handleMeasurementChange = (event) => {
    const { name, value } = event.target;
    setMeasurement((current) => ({ ...current, [name]: value }));
    clearSubmitError();
  };

  const handlePaymentChange = (event) => {
    const { name, value } = event.target;
    setPayment((current) => ({ ...current, [name]: value }));
    clearSubmitError();
  };

  const handleUpdateOrder = async (event) => {
    event.preventDefault();
    setError(emptyError);
    setIsSubmitting(true);

    try {
      const result = await apiFetch(`/orderUpdate/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order,
          measurement,
          payment,
        }),
      });
      const res = await result.json();

      if (!res.success) {
        setError({
          type: 'submit',
          message: res.message || 'Unable to update this order.',
        });
        return;
      }

      navigate(`/customers/${customerId}`, {
        state: {
          orderActionMessage: 'Order updated successfully.',
        },
      });
    } catch (requestError) {
      console.error(requestError);
      setError({
        type: 'submit',
        message: 'Unable to update this order. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="order-workspace-page">
      {error.type === 'submit' && (
        <div className="order-workspace-toast-wrap" aria-live="polite">
          <div className="order-workspace-toast order-workspace-toast--error" role="alert">
            <span className="order-workspace-toast__icon" aria-hidden="true">!</span>
            <span className="order-workspace-toast__content">
              <strong>Request failed</strong>
              <span>{error.message}</span>
            </span>
          </div>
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
              <p className="order-workspace-eyebrow">Edit Order</p>
              <p>Update order details, measurements and payment record</p>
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

        {isLoading && (
          <section className="order-workspace-state order-workspace-state--loading" role="status">
            <span className="order-workspace-state__spinner" aria-hidden="true" />
            <div>
              <strong>Loading order details...</strong>
              <p>Please wait while the order record is prepared.</p>
            </div>
          </section>
        )}

        {!isLoading && error.type === 'load' && (
          <section className="order-workspace-state order-workspace-state--error" role="alert">
            <strong>Unable to load order details</strong>
            <p>{error.message}</p>
          </section>
        )}

        {!isLoading && error.type !== 'load' && (
          <>
            <section className="order-summary-strip" aria-label="Order summary">
              <div className="order-summary-strip__title">
                <span>Order ID</span>
                <strong>#{orderId}</strong>
              </div>
              <dl>
                <div>
                  <dt>Dress Type</dt>
                  <dd>{order.dressType}</dd>
                </div>
                <div>
                  <dt>Current Status</dt>
                  <dd className="order-summary-strip__status">{order.status}</dd>
                </div>
              </dl>
            </section>

            <OrderForm
              mode="edit"
              order={order}
              measurement={measurement}
              payment={payment}
              onOrderChange={handleOrderChange}
              onMeasurementChange={handleMeasurementChange}
              onPaymentChange={handlePaymentChange}
              onSubmit={handleUpdateOrder}
              isLoading={isSubmitting}
            />
          </>
        )}
      </div>
    </main>
  );
}

export default EditOrder;
