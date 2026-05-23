export default function CustomerForm({ data, onChange, onNext }) {
  return (
    <div className="form-section">
      <div className="section-header">
        <h2>Customer Information</h2>
        <p className="section-desc">Enter the customer details for the invoice</p>
      </div>
      <div className="form-grid">
        <div className="form-group">
          <label className="field-label">
            <span className="label-text">Customer Name</span>
            <span className="required">*</span>
          </label>
          <div className="input-wrapper">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input type="text" placeholder="Enter customer name" value={data.customerName}
              onChange={e => onChange('customerName', e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="field-label">
            <span className="label-text">Mobile Number</span>
            <span className="required">*</span>
          </label>
          <div className="input-wrapper">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
            <input type="text" placeholder="Enter mobile number" value={data.customerMobile}
              onChange={e => onChange('customerMobile', e.target.value)} />
          </div>
        </div>
        <div className="form-group full-width">
          <label className="field-label">
            <span className="label-text">Address</span>
            <span className="required">*</span>
          </label>
          <div className="input-wrapper">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <textarea placeholder="Enter complete address" value={data.address}
              onChange={e => onChange('address', e.target.value)} />
          </div>
        </div>
      </div>
      <div className="form-footer">
        <button className="btn btn-primary" onClick={onNext}>
          Continue to Products
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
