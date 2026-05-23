import { useState } from 'react'
import CustomerForm from './components/CustomerForm'
import ProductForm from './components/ProductForm'
import InvoicePreview from './components/InvoicePreview'
import './App.css'

const API_BASE = '/api'

export default function App() {
  const [tab, setTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [customer, setCustomer] = useState({ customerName: '', customerMobile: '', address: '' })
  const [products, setProducts] = useState([])

  const updateCustomer = (field, value) =>
    setCustomer(prev => ({ ...prev, [field]: value }))

  const handleNext = () => {
    if (!customer.customerName || !customer.customerMobile || !customer.address) {
      setError('Please fill in all customer details')
      return
    }
    setError('')
    setTab(1)
  }

  const validateProducts = () => {
    if (products.length === 0) {
      setError('Please add at least one product')
      return false
    }
    const invalid = products.some(p => !p.productName || !p.productCode || p.qty < 1)
    if (invalid) {
      setError('Please fill in all product fields correctly')
      return false
    }
    return true
  }

  const generateInvoice = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/generate-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...customer, products }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate invoice')
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const handlePreview = async () => {
    if (!validateProducts()) return
    const data = await generateInvoice()
    if (data) setPreview(data)
  }

  const handleGenerate = async () => {
    if (!validateProducts()) return
    const data = await generateInvoice()
    if (data) {
      const a = document.createElement('a')
      a.href = data.url
      a.download = data.filename
      a.click()
    }
  }

  const handleDownload = () => {
    if (!preview) return
    const a = document.createElement('a')
    a.href = preview.url
    a.download = preview.filename
    a.click()
  }

  const handleNewInvoice = () => {
    setPreview(null)
    setCustomer({ customerName: '', customerMobile: '', address: '' })
    setProducts([])
    setTab(0)
    setError('')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="brand-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18" /><path d="M9 21V9" />
              </svg>
            </div>
            <div>
              <h1>Invoice & Barcode Generator</h1>
              <span className="brand-sub">Enterprise Invoice Management System</span>
            </div>
          </div>
        </div>
      </header>

      <div className="app-body">
        <div className="tab-nav">
          <button className={`tab-btn ${tab === 0 ? 'active' : ''}`} onClick={() => setTab(0)} disabled={!!preview}>
            <span className="tab-num">01</span>
            <span className="tab-label">Customer Details</span>
          </button>
          <div className="tab-connector">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" /><path d="M15 18l6-6-6-6" />
            </svg>
          </div>
          <button className={`tab-btn ${tab === 1 ? 'active' : ''}`} onClick={() => setTab(1)} disabled={!!preview}>
            <span className="tab-num">02</span>
            <span className="tab-label">Product Details</span>
          </button>
        </div>

        {error && <div className="alert alert-error"><span className="alert-icon">⚠</span>{error}</div>}

        <div className="form-card">
          {tab === 0 && (
            <CustomerForm data={customer} onChange={updateCustomer} onNext={handleNext} />
          )}
          {tab === 1 && (
            <ProductForm
              products={products} onChange={setProducts}
              onBack={() => setTab(0)}
              onPreview={handlePreview}
              onGenerate={handleGenerate}
            />
          )}
        </div>
      </div>

      {preview && (
        <InvoicePreview
          preview={preview}
          onDownload={handleDownload}
          onClose={handleNewInvoice}
        />
      )}

      {loading && (
        <div className="overlay">
          <div className="spinner-card">
            <div className="spinner-ring"></div>
            <p>Generating Invoice...</p>
          </div>
        </div>
      )}
    </div>
  )
}
