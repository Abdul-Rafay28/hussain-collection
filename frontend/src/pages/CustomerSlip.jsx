import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import '../styles/customerSlip.css';
import { apiFetch } from '../config/api';

const displayValue = (value) => (
  value === null || value === undefined || value === '' ? '-' : String(value)
);

const formatDate = (value) => {
  if (!value) return '-';

  const isoDate = String(value).slice(0, 10);
  const [year, month, day] = isoDate.split('-');

  if (year && month && day) return `${day}/${month}/${year}`;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('en-GB');
};

function CustomerSlip() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [slipData, setSlipData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const getCustomerSlip = async () => {
      setIsLoading(true);
      setError('');

      try {
        const result = await apiFetch(`/order/customerslip/${orderId}`, {
          method: 'GET',
          credentials: 'include',
        });
        const res = await result.json();

        if (!result.ok || !res.success) {
          throw new Error(res.message || 'Unable to load customer slip.');
        }

        if (isActive) setSlipData(res.data);
      } catch (requestError) {
        if (isActive) {
          setError(requestError.message || 'Unable to load customer slip.');
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    getCustomerSlip();

    return () => {
      isActive = false;
    };
  }, [orderId]);

  if (isLoading) {
    return (
      <main className="customer-slip-page customer-slip-page--state">
        <section className="customer-slip-state" role="status">
          <strong>Preparing customer slip...</strong>
          <span>Please wait while the order details are loaded.</span>
        </section>
      </main>
    );
  }

  if (error || !slipData) {
    return (
      <main className="customer-slip-page customer-slip-page--state">
        <section className="customer-slip-state customer-slip-state--error" role="alert">
          <strong>Unable to load customer slip</strong>
          <span>{error || 'Customer slip data is unavailable.'}</span>
          <button type="button" onClick={() => navigate(-1)}>Back to Customer</button>
        </section>
      </main>
    );
  }

  const payment = slipData.payment || {};

  return (
    <main className="customer-slip-page">
      <nav className="customer-slip-toolbar" aria-label="Customer slip actions">
        <button type="button" onClick={() => navigate(-1)}>Back to Customer</button>
        <button className="customer-slip-toolbar__print" type="button" onClick={() => window.print()}>
          Print Slip
        </button>
      </nav>

      <article className="customer-slip-sheet" aria-label="Hussain Collection customer slip">
        <img className="customer-slip-watermark" src="/hussain-slip-logo.svg" alt="" aria-hidden="true" />

        <header className="customer-slip-header">
          <img className="customer-slip-header__logo" src="/hussain-slip-logo.svg" alt="Hussain Collection logo" />
          <div className="customer-slip-header__brand">
            <h1><strong>H</strong><span>Collection</span></h1>
            <p>Gents Specialist</p>
            <ul aria-label="Services">
              <li>Image Print</li>
              <li>Stitching</li>
              <li>Textile Design</li>
              <li>Fabric Buying Sale</li>
              <li>Fabric Embroidery</li>
            </ul>
          </div>
        </header>

        <section className="customer-slip-details" aria-label="Order and payment details">
          <dl className="customer-slip-fields">
            <div><dt>Quantity : </dt><dd>{displayValue(slipData.quantity)}</dd></div>
            <div><dt>Total : </dt><dd>{displayValue(payment.totalAmount)}</dd></div>
            <div><dt>Advance : </dt><dd>{displayValue(payment.advanceAmount)}</dd></div>
            <div><dt>Balance : </dt><dd>{displayValue(payment.remainingAmount)}</dd></div>
            <div><dt>Booking Date : </dt><dd>{formatDate(slipData.createdAt)}</dd></div>
            <div><dt>Delivery Date : </dt><dd>{formatDate(slipData.deliveryDate)}</dd></div>
          </dl>

          <aside className="customer-slip-computer-id">
            <h2>Customer ID</h2>
            <strong>{displayValue(slipData.customer?.customerCode).toUpperCase()}</strong>
          </aside>
        </section>

        <section className="customer-slip-lower">
          <div className="customer-slip-lower__left">
            <figure className="customer-slip-qr-block">
              <img
                className="customer-slip-qr"
                src="/customer-slip-qr-placeholder.svg"
                alt="Hussain Collection website QR code"
              />
              <figcaption>Scan to visit our website</figcaption>
            </figure>
            <div className="customer-slip-signature">
              <i aria-hidden="true" />
              <span>Signature</span>
            </div>
          </div>

          <address className="customer-slip-phones">
            <p><img src="/slip-phone-icon.svg" alt="Phone" /> 0222 620055</p>
            <p><img src="/slip-whatsapp-icon.svg" alt="WhatsApp" /> 03173735629</p>
            <p><img src="/slip-whatsapp-icon.svg" alt="WhatsApp" /> 0333 2620991</p>
          </address>
        </section>

        <footer className="customer-slip-footer">
          <p className="customer-slip-address">Shop # 6, Dubai Centre, Tilak Incline, Sirary Ghat Road, Hyd.</p>
          <div className="customer-slip-contact-line">
            <span>Email: hussainimageprint@gmail.com</span>
            <span>www.facebook.com/hussaincollection</span>
            <span>Visit: www.hussaincollection.com</span>
          </div>
        </footer>

        <div className="customer-slip-ribbon" aria-hidden="true">
          <span />
          <span />
        </div>
      </article>
    </main>
  );
}

export default CustomerSlip;
