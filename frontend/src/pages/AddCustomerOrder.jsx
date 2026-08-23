import { useEffect, useState } from 'react';
import '../styles/addCustomerOrder.css';
import '../styles/orderControls.css';
import { useNavigate } from 'react-router';
import OrderQuantityInput from '../components/OrderQuantityInput.jsx';
import ThemedDatePicker from '../components/ThemedDatePicker.jsx';
import ThemedStatusSelect from '../components/ThemedStatusSelect.jsx';
import { apiFetch } from '../config/api.js';

const formatCustomerCodeInput = (value) => {
    const uppercaseValue = String(value).toUpperCase();

    if (!uppercaseValue) return '';
    if (!uppercaseValue.startsWith('H')) return '';
    if (uppercaseValue.length === 1) return 'H';
    if (uppercaseValue[1] !== 'C') return 'H';

    const numbers = uppercaseValue.slice(2).replace(/\D/g, '');
    return `HC-${numbers}`;
};

function AddCustomerOrder() {

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const [isCustomerCreated, setIsCustomerCreated] = useState(false);
    const [savedCustomerId, setSavedCustomerId] = useState(null);
    const [ordersAddedCount, setOrdersAddedCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!message) return undefined;

        const timer = setTimeout(() => {
            setMessage('');
        }, 5000);

        return () => clearTimeout(timer);
    }, [message]);

    const [customer, setCustomer] = useState({
        customerCode: "",
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        city: ""
    })

    const [order, setOrder] = useState({
        dressType: "",
        quantity: "",
        fabricColor: "",
        designInstructions: "",
        status: "PENDING",
        deliveryDate: "",
    });

    const [measurement, setMeasurement] = useState({
        length: "",
        shoulder: "",
        chest: "",
        waist: "",
        hip: "",
        sleeve: "",
        collar: "",
        armhole: "",
        cuff: "",
        trouserLength: "",
        bottomPancha: "",
        shalwarLength: "",
        kameezLength: "",
        thighs: "",
        fly: "",
        extraMeasurementNotes: "",
    });

    const [payment, setPayment] = useState({
        totalAmount: "",
        advanceAmount: "",
        remainingAmount: "",
    });


    const handleCustomerAdd = (e) => {
        const { name, value } = e.target;

        let finalValue = value;

        if (name === "customerCode") {
            finalValue = formatCustomerCodeInput(value);
        }

        if (name === "phone") {
            finalValue = value.replace(/\D/g, "");
        }

        setCustomer((prev) => ({
            ...prev,
            [name]: finalValue,
        }));

        setError("");
    };

    const handleCustomerCodeKeyDown = (e) => {
        if (e.key !== 'Backspace' || customer.customerCode !== 'HC-') return;

        e.preventDefault();
        setCustomer((prev) => ({
            ...prev,
            customerCode: 'H',
        }));
        setError('');
    };

    const handleOrderAdd = (e) => {
        const { name, value } = e.target;

        setOrder((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError('');
    };

    const handleMeasurementAdd = (e) => {
        const { name, value } = e.target;

        setMeasurement((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError('');
    };

    const handlePaymentDetialsAdd = (e) => {
        const { name, value } = e.target;

        setPayment((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError('');
    }


    const saveCurrentOrder = async (action) => {
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            let endpoint = '';
            let bodyData = {};

            if (!isCustomerCreated) {
                endpoint = '/createCustomerOrder';

                bodyData = {
                    customer,
                    order,
                    measurement,
                    payment,
                };
            } else {
                endpoint = '/existingCustomer-order';

                bodyData = {
                    customerCode: customer.customerCode,
                    order,
                    measurement,
                    payment,
                };
            }

            const result = await apiFetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bodyData),
            });

            const res = await result.json();

            if (!result.ok || !res.success) {
                setError(res.message || 'Order save nahi ho saka');
                return;
            }

            let customerId = savedCustomerId;

            if (!isCustomerCreated) {
                customerId =
                    res.customerData?.customer?.id ||
                    res.data?.customer?.id ||
                    res.customer?.id;

                setIsCustomerCreated(true);
                setSavedCustomerId(customerId);
            }

            setOrdersAddedCount((prev) => prev + 1);

            if (action === 'next') {
                setMessage('Order saved successfully. Add next order now.');
                clearOrderForm();
                return;
            }

            if (action === 'view') {
                navigate(`/customer/${customerId}`, {
                    state: {
                        orderActionMessage: 'Customer and order created successfully.',
                    },
                });
            }
        } catch (err) {
            console.error('Save order error:', err);
            setError('Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    const handleAddNextOrder = (e) => {
        e.preventDefault();
        saveCurrentOrder("next");
    };

    const handleSaveCustomerOrder = (e) => {
        e.preventDefault();
        saveCurrentOrder("view");
    };
    const clearOrderForm = () => {
        setOrder({
            dressType: "",
            quantity: "",
            fabricColor: "",
            designInstructions: "",
            status: "PENDING",
            deliveryDate: "",
        });

        setMeasurement({
            length: "",
            shoulder: "",
            chest: "",
            waist: "",
            hip: "",
            sleeve: "",
            collar: "",
            armhole: "",
            cuff: "",
            trouserLength: "",
            bottomPancha: "",
            shalwarLength: "",
            kameezLength: "",
            thighs: "",
            fly: "",
            extraMeasurementNotes: "",
        });

        setPayment({
            totalAmount: "",
            advanceAmount: "",
        });
    };


    return (
        <main className="add-order-page">
            {(error || message) && (
                <div className="add-order-toast-wrap" aria-live="polite">
                    {error && (
                        <div className="add-order-toast add-order-toast--error" role="alert">
                            <span className="add-order-toast__icon" aria-hidden="true">!</span>
                            <span className="add-order-toast__content">
                                <strong>Request failed</strong>
                                <span>{error}</span>
                            </span>
                        </div>
                    )}

                    {message && (
                        <div className="add-order-toast add-order-toast--success" role="status">
                            <span className="add-order-toast__icon" aria-hidden="true">&#10003;</span>
                            <span className="add-order-toast__content">
                                <strong>Success</strong>
                                <span>{message}</span>
                            </span>
                        </div>
                    )}
                </div>
            )}

            <section className="add-order-shell">
                <header className="add-order-header">
                    <div className="add-order-brand" aria-hidden="true">
                        <img className="brand-logo__image" src="/hussain-logo-v2.svg" alt="Hussain Collection logo" />
                    </div>
                    <div>
                        <h1 className="software-brand-heading">
                            <span className="software-brand-heading__hussain">Hussain</span>{' '}
                            <span className="software-brand-heading__collection">Collection</span>
                        </h1>
                        <p className="add-order-eyebrow">Add Customer / Order</p>
                        <p>Create customer details, order details, measurements and payment record.</p>
                    </div>
                    <div className='single-customer-header__actions'>
                        <button onClick={() => navigate('/dashboard')} className="single-customer-back" type="button">
                            Back to Dashboard
                        </button>
                    </div>
                </header>

                <form onSubmit={(e) => e.preventDefault()} className="add-order-form">
                    <section className="form-section">
                        <div className="form-section__head">
                            <h2>Customer Details</h2>
                            <p>Basic customer identity and contact information.</p>
                        </div>

                        <div className="form-grid">
                            <label className="field">
                                <span>Customer ID</span>
                                <input name="customerCode" type="text" value={customer.customerCode} disabled={isCustomerCreated} onChange={handleCustomerAdd} onKeyDown={handleCustomerCodeKeyDown} placeholder="HC-1001" autoCapitalize="characters" spellCheck="false" />
                            </label>
                            <label className="field">
                                <span>First Name</span>
                                <input name="firstName" type="text" value={customer.firstName} disabled={isCustomerCreated} onChange={handleCustomerAdd} placeholder="Enter first name" />
                            </label>
                            <label className="field">
                                <span>Last Name</span>
                                <input name="lastName" type="text" value={customer.lastName} disabled={isCustomerCreated} onChange={handleCustomerAdd} placeholder="Enter last name" />
                            </label>
                            <label className="field">
                                <span>Phone Number</span>
                                <input name="phone" type="text" inputMode="numeric" maxLength={11} disabled={isCustomerCreated} value={customer.phone} onChange={handleCustomerAdd} placeholder="0300-0000000" />
                            </label>
                            <label className="field field--wide">
                                <span>Address</span>
                                <input name="address" type="text" value={customer.address} disabled={isCustomerCreated} onChange={handleCustomerAdd} placeholder="Enter address" />
                            </label>
                            <label className="field">
                                <span>City</span>
                                <input name="city" type="text" value={customer.city} disabled={isCustomerCreated} onChange={handleCustomerAdd} placeholder="Enter city" />
                            </label>
                        </div>
                    </section>

                    <section className="form-section">
                        <div className="form-section__head">
                            <h2>Order Details</h2>
                            <p>Dress type, delivery target and special design instructions.</p>
                        </div>

                        <div className="form-grid">
                            <label className="field">
                                <span>Dress Type</span>
                                <input name="dressType" value={order.dressType} onChange={handleOrderAdd} type="text" placeholder="Kurta, Shalwar Kameez, Suit, etc." />
                            </label>
                            <div className="field">
                                <span>Quantity</span>
                                <OrderQuantityInput name="quantity" value={order.quantity} onChange={handleOrderAdd} min={1} />
                            </div>
                            <label className="field">
                                <span>Fabric Color</span>
                                <input name="fabricColor" value={order.fabricColor} onChange={handleOrderAdd} type="text" placeholder="Black, White, Navy, etc." />
                            </label>
                            <div className="field">
                                <span>Order Status</span>
                                <ThemedStatusSelect name="status" value={order.status} onChange={handleOrderAdd} />
                            </div>
                            <div className="field">
                                <span>Delivery Date</span>
                                <ThemedDatePicker name="deliveryDate" value={order.deliveryDate} onChange={handleOrderAdd} />
                            </div>
                            <label className="field field--full">
                                <span>Design Instructions</span>
                                <textarea value={order.designInstructions} onChange={handleOrderAdd}
                                    name="designInstructions"
                                    placeholder="Collar style, cuff style, pockets, fitting instructions, etc."
                                />
                            </label>
                        </div>
                    </section>

                    <section className="form-section">
                        <div className="form-section__head">
                            <h2>Measurements</h2>
                            <p>Tailoring measurements for precise cutting and fitting.</p>
                        </div>

                        <div className="form-grid form-grid--measurements">
                            <label className="field">
                                <span>Length</span>
                                <input name="length" value={measurement.length} onChange={handleMeasurementAdd} type="text" />
                            </label>
                            <label className="field">
                                <span>Shoulder</span>
                                <input name="shoulder" value={measurement.shoulder} onChange={handleMeasurementAdd} type="text" />
                            </label>
                            <label className="field">
                                <span>Chest</span>
                                <input name="chest" value={measurement.chest} onChange={handleMeasurementAdd} type="text" />
                            </label>
                            <label className="field">
                                <span>Waist</span>
                                <input name="waist" value={measurement.waist} onChange={handleMeasurementAdd} type="text" />
                            </label>
                            <label className="field">
                                <span>Hip</span>
                                <input name="hip" type="text" value={measurement.hip} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Sleeve</span>
                                <input name="sleeve" type="text" value={measurement.sleeve} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Collar</span>
                                <input name="collar" type="text" value={measurement.collar} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Armhole</span>
                                <input name="armhole" type="text" value={measurement.armhole} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Cuff</span>
                                <input name="cuff" type="text" value={measurement.cuff} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Trouser Length</span>
                                <input name="trouserLength" type="text" value={measurement.trouserLength} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Bottom Pancha</span>
                                <input name="bottomPancha" value={measurement.bottomPancha} onChange={handleMeasurementAdd} type="text" />
                            </label>
                            <label className="field">
                                <span>Shalwar Length</span>
                                <input name="shalwarLength" type="text" value={measurement.shalwarLength} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Kameez Length</span>
                                <input name="kameezLength" type="text" value={measurement.kameezLength} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Thighs</span>
                                <input name="thighs" type="text" value={measurement.thighs} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field">
                                <span>Fly</span>
                                <input name="fly" type="text" value={measurement.fly} onChange={handleMeasurementAdd} />
                            </label>
                            <label className="field field--full">
                                <span>Extra Measurement Notes</span>
                                <textarea
                                    name="extraMeasurementNotes" value={measurement.extraMeasurementNotes} onChange={handleMeasurementAdd}
                                    placeholder="Loose fitting, special cutting notes, extra instructions, etc."
                                />
                            </label>
                        </div>
                    </section>

                    <section className="form-section">
                        <div className="form-section__head">
                            <h2>Payment Details</h2>
                            <p>Initial payment record for this customer order.</p>
                        </div>

                        <div className="form-grid">
                            <label className="field">
                                <span>Total Amount</span>
                                <input name="totalAmount" type="text" inputMode="decimal" value={payment.totalAmount} onChange={handlePaymentDetialsAdd} placeholder="Enter total amount" />
                            </label>
                            <label className="field">
                                <span>Advance Amount</span>
                                <input name="advanceAmount" type="text" inputMode="decimal" value={payment.advanceAmount} onChange={handlePaymentDetialsAdd} placeholder="Enter advance amount" />
                            </label>

                        </div>

                        <p className="payment-note">Remaining amount and payment status will be calculated automatically.</p>
                    </section>

                    <div className="add-order-actions">
                        <button
                            className="add-order-button add-order-button--primary"
                            onClick={handleSaveCustomerOrder}
                            type="button"
                            disabled={isLoading}
                        >
                            {isLoading ? "Saving..." : "Save Customer & Order"}
                        </button>

                        <button
                            className="add-order-button add-order-button--secondary"
                            onClick={handleAddNextOrder}
                            type="button"
                            disabled={isLoading}
                        >
                            {isLoading ? "Saving..." : "Add Next Order"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}

export default AddCustomerOrder;
