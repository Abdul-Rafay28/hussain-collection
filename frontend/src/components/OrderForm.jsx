import '../styles/orderForm.css';
import '../styles/orderControls.css';
import OrderQuantityInput from './OrderQuantityInput.jsx';
import ThemedDatePicker from './ThemedDatePicker.jsx';
import ThemedStatusSelect from './ThemedStatusSelect.jsx';

const measurementFields = [
  ['length', 'Length'],
  ['shoulder', 'Shoulder'],
  ['chest', 'Chest'],
  ['waist', 'Waist'],
  ['hip', 'Hip'],
  ['sleeve', 'Sleeve'],
  ['collar', 'Collar'],
  ['armhole', 'Armhole'],
  ['cuff', 'Cuff'],
  ['trouserLength', 'Trouser Length'],
  ['bottomPancha', 'Bottom Pancha'],
  ['shalwarLength', 'Shalwar Length'],
  ['kameezLength', 'Kameez Length'],
  ['thighs', 'Thighs'],
  ['fly', 'Fly'],
];

function OrderForm({
  mode,
  order,
  measurement,
  payment,
  onOrderChange,
  onMeasurementChange,
  onPaymentChange,
  onAddExtraOrder,
  onSubmit,
  isLoading,
}) {
  const submitText = mode === 'edit'
    ? (isLoading ? 'Updating...' : 'Update Order')
    : 'Add Order';

  return (
    <form className="shared-order-form" onSubmit={onSubmit}>
      <section className="shared-order-section">
        <div className="shared-order-section__heading">
          <div>
            <span>01</span>
            <h2>Order Details</h2>
          </div>
          <p>Dress information, delivery target and stitching instructions.</p>
        </div>

        <div className="shared-order-grid">
          <label className="shared-order-field">
            <span>Dress Type</span>
            <input
              type="text"
              name="dressType"
              value={order.dressType}
              onChange={onOrderChange}
              placeholder="Kurta, Shalwar Kameez, Suit, etc."
            />
          </label>

          <div className="shared-order-field">
            <span>Quantity</span>
            <OrderQuantityInput
              name="quantity"
              min="1"
              value={order.quantity}
              onChange={onOrderChange}
            />
          </div>

          <label className="shared-order-field">
            <span>Fabric Color</span>
            <input
              type="text"
              name="fabricColor"
              value={order.fabricColor}
              onChange={onOrderChange}
              placeholder="Black, white, navy, etc."
            />
          </label>

          <div className="shared-order-field">
            <span>Order Status</span>
            <ThemedStatusSelect
              name="status"
              value={order.status}
              onChange={onOrderChange}
            />
          </div>

          <div className="shared-order-field">
            <span>Delivery Date</span>
            <ThemedDatePicker
              name="deliveryDate"
              value={order.deliveryDate}
              onChange={onOrderChange}
            />
          </div>

          <label className="shared-order-field shared-order-field--full">
            <span>Design Instructions</span>
            <textarea
              name="designInstructions"
              value={order.designInstructions}
              onChange={onOrderChange}
              placeholder="Collar style, cuff style, pockets, fitting instructions, etc."
            />
          </label>
        </div>
      </section>

      <section className="shared-order-section">
        <div className="shared-order-section__heading">
          <div>
            <span>02</span>
            <h2>Measurements</h2>
          </div>
          <p>Keep all cutting and fitting measurements in one compact record.</p>
        </div>

        <div className="shared-order-grid shared-order-grid--measurements">
          {measurementFields.map(([name, label]) => (
            <label className="shared-order-field" key={name}>
              <span>{label}</span>
              <input
                type="text"
                inputMode="decimal"
                name={name}
                value={measurement[name]}
                onChange={onMeasurementChange}
              />
            </label>
          ))}

          <label className="shared-order-field shared-order-field--full">
            <span>Extra Measurement Notes</span>
            <textarea
              name="extraMeasurementNotes"
              value={measurement.extraMeasurementNotes}
              onChange={onMeasurementChange}
              placeholder="Loose fitting, special cutting notes, extra instructions, etc."
            />
          </label>
        </div>
      </section>

      <section className="shared-order-section">
        <div className="shared-order-section__heading">
          <div>
            <span>03</span>
            <h2>Payment Details</h2>
          </div>
          <p>Enter the agreed total and advance payment amounts.</p>
        </div>

        <div className="shared-order-grid shared-order-grid--payment">
          <label className="shared-order-field">
            <span>Total Amount</span>
            <input
              type="text"
              inputMode="decimal"
              name="totalAmount"
              value={payment.totalAmount}
              onChange={onPaymentChange}
              placeholder="Enter total amount"
            />
          </label>

          <label className="shared-order-field">
            <span>Advance Amount</span>
            <input
              type="text"
              inputMode="decimal"
              name="advanceAmount"
              value={payment.advanceAmount}
              onChange={onPaymentChange}
              placeholder="Enter advance amount"
            />
          </label>
        </div>

        <p className="shared-order-payment-note">
          Remaining amount and payment status will be calculated automatically.
        </p>
      </section>

      <footer className="shared-order-form__footer">
        {mode === 'edit' ? (
          <button
            className="shared-order-submit"
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {submitText}
            <span aria-hidden="true">&#8594;</span>
          </button>
        ) : (
          <>
            <button
              className="shared-order-submit shared-order-submit--secondary"
              type="button"
              onClick={onAddExtraOrder}
              disabled={isLoading}
              aria-busy={isLoading}
            >
              <span aria-hidden="true">+</span>
              {isLoading ? 'Saving...' : 'Add Extra Order'}
            </button>
            <button
              className="shared-order-submit"
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Order & View Customer'}
              <span aria-hidden="true">&#8594;</span>
            </button>
          </>
        )}
      </footer>
    </form>
  );
}

export default OrderForm;
