export default function ProductForm({ products, onChange, onBack, onPreview, onGenerate }) {
  const addProduct = () => {
    onChange([...products, { productName: '', productCode: '', qty: 1, rate: 0, amount: 0 }])
  }

  const removeProduct = (index) => {
    if (products.length === 1) return
    onChange(products.filter((_, i) => i !== index))
  }

  const updateProduct = (index, field, value) => {
    const updated = [...products]
    updated[index] = { ...updated[index], [field]: value }
    if (field === 'qty' || field === 'rate') {
      const qty = field === 'qty' ? Number(value) : Number(updated[index].qty)
      const rate = field === 'rate' ? Number(value) : Number(updated[index].rate)
      updated[index].amount = qty * rate
    }
    onChange(updated)
  }

  return (
    <div className="form-section">
      <div className="section-header">
        <h2>Product Details</h2>
        <p className="section-desc">Add the products/services to be included in the invoice</p>
      </div>

      <div className="product-table-wrapper">
        <table className="product-table">
          <thead>
            <tr>
              <th className="col-num">#</th>
              <th className="col-name">Product Name</th>
              <th className="col-code">Product Code</th>
              <th className="col-qty">QTY</th>
              <th className="col-rate">Rate ($)</th>
              <th className="col-amount">Amount ($)</th>
              <th className="col-action"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={i}>
                <td className="col-num">{i + 1}</td>
                <td className="col-name">
                  <input type="text" placeholder="Product name" value={p.productName}
                    onChange={e => updateProduct(i, 'productName', e.target.value)} />
                </td>
                <td className="col-code">
                  <input type="text" placeholder="Product code" value={p.productCode}
                    onChange={e => updateProduct(i, 'productCode', e.target.value)} />
                </td>
                <td className="col-qty">
                  <input type="number" min="1" value={p.qty}
                    onChange={e => updateProduct(i, 'qty', e.target.value)} />
                </td>
                <td className="col-rate">
                  <input type="number" min="0" step="0.01" value={p.rate}
                    onChange={e => updateProduct(i, 'rate', e.target.value)} />
                </td>
                <td className="col-amount">
                  <span className="amount-value">${p.amount.toFixed(2)}</span>
                </td>
                <td className="col-action">
                  {products.length > 1 && (
                    <button className="btn-icon btn-remove" onClick={() => removeProduct(i)}
                      title="Remove product">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-actions">
        <button className="btn btn-outline" onClick={addProduct}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Product
        </button>
      </div>

      <div className="form-footer between">
        <button className="btn btn-secondary" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <div className="form-footer-right">
          <button className="btn btn-outline" onClick={onPreview}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
          <button className="btn btn-primary" onClick={onGenerate}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Generate Invoice
          </button>
        </div>
      </div>
    </div>
  )
}
