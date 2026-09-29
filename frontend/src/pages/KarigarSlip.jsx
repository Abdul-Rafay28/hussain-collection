import { useLocation, useNavigate, useParams } from 'react-router';
import '../styles/karigarSlip.css';

const measurementDefinitions = [
  ['length', 'Length'],
  ['shoulder', 'Shoulder'],
  ['chest', 'Chest'],
  ['waist', 'Waist'],
  ['hip', 'Hip'],
  ['sleeve', 'Sleeve'],
  ['armhole', 'Armhole'],
  ['collar', 'Collar'],
  ['cuff', 'Cuff'],
  ['thighs', 'Thighs'],
  ['fly', 'Fly'],
  ['trouserLength', 'Trouser Length'],
  ['bottomPancha', 'Bottom Pancha'],
  ['shalwarLength', 'Shalwar Length'],
  ['kameezLength', 'Kameez Length'],
];

const displayValue = (value) => (
  value === null || value === undefined ? '' : String(value)
);

const formatCustomerName = (...nameParts) => (
  nameParts
    .map(displayValue)
    .join(' ')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase()
    .replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toLocaleUpperCase())
);

const formatSlipDate = (value) => {
  if (!value) return '';

  const datePart = String(value).split('T')[0];
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (match) {
    const [, year, month, day] = match;
    const monthName = new Date(Number(year), Number(month) - 1, 1)
      .toLocaleDateString('en-US', { month: 'short' });

    return `${day}\u202f/\u202f${monthName}\u202f/\u202f${year}`;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? displayValue(value)
    : `${String(date.getDate()).padStart(2, '0')}\u202f/\u202f${date.toLocaleDateString('en-US', { month: 'short' })}\u202f/\u202f${date.getFullYear()}`;
};

function MeasurementTable({ rows, startIndex }) {
  const balancedRows = Array.from({ length: 8 }, (_, index) => rows[index] || null);

  return (
    <table className="karigar-slip-table">
      <thead>
        <tr>
          <th className="karigar-slip-table__number">No.</th>
          <th>Measurement</th>
          <th className="karigar-slip-table__size">Size (Inch)</th>
        </tr>
      </thead>
      <tbody>
        {balancedRows.map((row, index) => (
          <tr key={row ? `${row.label}-${startIndex + index}` : `empty-${startIndex + index}`}>
            <td>{row ? `${startIndex + index}.` : ''}</td>
            <td>{row?.label || ''}</td>
            <td>{row?.value || ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function KarigarSlip() {
  const location = useLocation();
  const navigate = useNavigate();
  const { customerId } = useParams();
  const customer = location.state?.customer || {};
  const order = location.state?.order || {};
  const measurement = order.measurement || {};

  const measurementRows = measurementDefinitions.map(([key, label]) => ({
    label,
    value: displayValue(measurement[key]),
  }));

  const splitIndex = Math.ceil(measurementRows.length / 2);
  const leftMeasurements = measurementRows.slice(0, splitIndex);
  const rightMeasurements = measurementRows.slice(splitIndex);

  return (
    <main className="karigar-slip-page">
      <nav className="karigar-slip-toolbar" aria-label="Work slip actions">
        <button type="button" onClick={() => navigate(`/customers/${customerId}`)}>
          Back to Customer
        </button>
        <button className="karigar-slip-toolbar__print" type="button" onClick={() => window.print()}>
          Print Work Slip
        </button>
      </nav>

      <article className="karigar-slip-sheet" aria-label="Karigar work slip">
        <img
          className="karigar-slip-watermark"
          src="/hussain-slip-logo.svg"
          alt=""
          aria-hidden="true"
        />

        <header className="karigar-slip-header">
          <div className="karigar-slip-header__logo">
            <img src="/hussain-slip-logo.svg" alt="Hussain Collection logo" />
          </div>
          <div className="karigar-slip-header__brand">
            <h1><strong>H</strong><span> Collection</span></h1>
            <p>Measurement Receipt</p>
            <div className="karigar-slip-divider" aria-hidden="true">
              <span />
            </div>
          </div>
        </header>

        <section className="karigar-slip-customer" aria-label="Customer information">
          <div className="karigar-slip-field karigar-slip-field--name">
            <span>Customer Name : </span>
            <strong>{formatCustomerName(customer.firstName, customer.lastName)}</strong>
          </div>
          <div className="karigar-slip-field karigar-slip-field--booking">
            <span>Booking Date : </span>
            <strong>{formatSlipDate(order.createdAt || measurement.createdAt || order.payment?.createdAt)}</strong>
          </div>
          <div className="karigar-slip-field karigar-slip-field--code">
            <span>Customer ID : </span>
            <strong>{displayValue(customer.customerCode)}</strong>
          </div>
          <div className="karigar-slip-field karigar-slip-field--delivery">
            <span>Delivery Date : </span>
            <strong>{formatSlipDate(order.deliveryDate)}</strong>
          </div>
        </section>

        <section className="karigar-slip-section">
          <div className="karigar-slip-section__title karigar-slip-section__title--centered">
            <h2>Design Instructions</h2>
          </div>
          <div className="karigar-slip-writing-box karigar-slip-writing-box--design">
            <p>{displayValue(order.designInstructions)}</p>
          </div>
        </section>

        <section className="karigar-slip-section karigar-slip-section--measurements">
          <div className="karigar-slip-section__title karigar-slip-section__title--centered">
            <h2>Measurements</h2>
          </div>
          <div className="karigar-slip-tables">
            <MeasurementTable rows={leftMeasurements} startIndex={1} />
            <MeasurementTable rows={rightMeasurements} startIndex={splitIndex + 1} />
          </div>
        </section>

        <section className="karigar-slip-section karigar-slip-section--notes">
          <div className="karigar-slip-section__title karigar-slip-section__title--centered">
            <h2>Extra Measurement Notes</h2>
          </div>
          <div className="karigar-slip-writing-box karigar-slip-writing-box--notes">
            <p>{displayValue(measurement.extraMeasurementNotes)}</p>
          </div>
        </section>

        <footer className="karigar-slip-footer">
          <div className="karigar-slip-signature">
            <span>Name :</span>
            <i />
          </div>
          <div className="karigar-slip-signature">
            <span>Signature</span>
            <i />
          </div>
        </footer>
      </article>
    </main>
  );
}

export default KarigarSlip;
