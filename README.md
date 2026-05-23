# Invoice & Barcode Generator

Enterprise-level invoice generation system with barcode support. Built with React frontend and Python Flask backend.

## Features

- **Two-step form flow** — Customer details → Product details with tab navigation
- **Dynamic product table** — Add/remove multiple products with auto-calculated amounts
- **Invoice preview** — View the generated invoice in-browser before downloading
- **PDF generation** — Professional enterprise-format invoices with:
  - Invoice number (auto-generated, e.g. `INV-20260523-ABC123`)
  - Company header (S and S Solution limited)
  - Customer billing/shipping details
  - Product table with quantities, rates, and amounts
  - Tax calculation (GST 10%)
  - Grand total
  - Barcode per product code
- **Barcode generation** — Code128 barcodes for each product code

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Backend | Python Flask |
| PDF | ReportLab |
| Barcode | python-barcode (Code128) |

## Project Structure

```
Project23_BarCodegenerator/
├── backend/
│   ├── app.py              # Flask API server
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main app with state management
│   │   ├── App.css         # Enterprise UI styles
│   │   ├── components/
│   │   │   ├── CustomerForm.jsx
│   │   │   ├── ProductForm.jsx
│   │   │   └── InvoicePreview.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── output/
    ├── barcodes/           # Generated barcode PNGs
    └── invoices/           # Generated invoice PDFs
```

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 18+

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The server starts at `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The dev server starts at `http://localhost:3000` with API proxy to the backend.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate-invoice` | Generate invoice PDF, returns JSON with invoice URL |
| GET | `/api/invoice/<filename>` | Retrieve/download invoice PDF |
| GET | `/api/barcode/<product_code>` | Get barcode image for a product code |
| GET | `/api/health` | Health check |

### POST `/api/generate-invoice`

Request body:
```json
{
  "customerName": "S and S Enterprise",
  "customerMobile": "9988776655",
  "address": "42 Industrial Area, Mumbai",
  "products": [
    { "productName": "Steel Rods", "productCode": "SR789", "qty": 10, "rate": 450, "amount": 4500 }
  ]
}
```

Response:
```json
{
  "invoiceNo": "INV-20260523-ABC123",
  "filename": "invoice_INV-20260523-ABC123.pdf",
  "url": "/api/invoice/invoice_INV-20260523-ABC123.pdf"
}
```

## Invoice Format

- Enterprise header with company name
- Invoice number, date, and GSTIN (11AA2SS33PP56HH)
- Bill To / Shipping Address
- Product table with columns: #, Product Name, Product Code, QTY, Rate, Amount
- Subtotal, GST (10%), Grand Total
- Barcodes for each product
- Footer with terms
