function OrderQuantityInput({ name = 'quantity', value, onChange, min = 1, placeholder = '0' }) {
  const changeQuantity = (step) => {
    const parsedValue = Number(value);
    const currentValue = Number.isFinite(parsedValue) ? parsedValue : min;
    const nextValue = Math.max(min, currentValue + step);

    onChange({ target: { name, value: String(nextValue) } });
  };

  return (
    <div className="themed-quantity">
      <input
        type="number"
        name={name}
        min={min}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />

      <div className="themed-quantity__stepper">
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => changeQuantity(1)}
        >
          <span className="themed-quantity__arrow themed-quantity__arrow--up" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => changeQuantity(-1)}
          disabled={Number(value) <= min}
        >
          <span className="themed-quantity__arrow themed-quantity__arrow--down" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default OrderQuantityInput;
