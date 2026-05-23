import os
import io
import uuid
import random
import string
from datetime import datetime

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from barcode import Code128
from barcode.writer import ImageWriter
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_RIGHT, TA_CENTER, TA_LEFT

app = Flask(__name__)
CORS(app)

from PIL.ImageFont import FreeTypeFont
if not hasattr(FreeTypeFont, 'getsize'):
    def _getsize(self, text):
        bbox = self.getbbox(text)
        if bbox:
            return bbox[2] - bbox[0], bbox[3] - bbox[1]
        return 0, 0
    FreeTypeFont.getsize = _getsize

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "output")
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(os.path.join(OUTPUT_DIR, "barcodes"), exist_ok=True)
os.makedirs(os.path.join(OUTPUT_DIR, "invoices"), exist_ok=True)

def generate_invoice_number():
    date_part = datetime.now().strftime("%Y%m%d")
    rand_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"INV-{date_part}-{rand_part}"

def generate_barcode_image(product_code):
    filepath = os.path.join(OUTPUT_DIR, "barcodes", f"{product_code}.png")
    if not os.path.exists(filepath):
        code = Code128(product_code, writer=ImageWriter())
        save_path = os.path.join(OUTPUT_DIR, "barcodes", product_code)
        code.save(save_path)
    return filepath

def create_invoice_pdf(data):
    invoice_no = generate_invoice_number()
    filename = f"invoice_{invoice_no}.pdf"
    filepath = os.path.join(OUTPUT_DIR, "invoices", filename)

    doc = SimpleDocTemplate(filepath, pagesize=A4,
                            topMargin=15*mm, bottomMargin=15*mm,
                            leftMargin=15*mm, rightMargin=15*mm)
    styles = getSampleStyleSheet()
    elements = []

    title_style = ParagraphStyle(
        'CustomTitle', parent=styles['Heading1'],
        fontSize=22, textColor=HexColor('#1a237e'), spaceAfter=4*mm,
        alignment=TA_CENTER
    )
    normal_style = ParagraphStyle(
        'CustomNormal', parent=styles['Normal'],
        fontSize=10, leading=14
    )
    small_style = ParagraphStyle(
        'Small', parent=styles['Normal'],
        fontSize=8, leading=10, textColor=HexColor('#555555')
    )

    header_data = [
        [Paragraph("<b>S and S Solution limited</b>", title_style),
         Paragraph(f"<b>Invoice #:</b> {invoice_no}<br/>"
                   f"<b>Date:</b> {datetime.now().strftime('%d-%b-%Y')}<br/>"
                   f"<b>GSTIN:</b> 11AA2SS33PP56HH",
                   ParagraphStyle('RightNormal', parent=normal_style,
                                  alignment=TA_RIGHT))]
    ]
    header_table = Table(header_data, colWidths=[90*mm, 90*mm])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 2*mm))

    address_line = HexColor('#e8eaf6')
    addr_data = [[
        Paragraph(f"<b>Bill To:</b><br/>{data['customerName']}<br/>{data['address']}<br/>Mob: {data['customerMobile']}",
                  ParagraphStyle('Address', parent=normal_style, fontSize=10, leading=15)),
        Paragraph("<b>Shipping Address:</b><br/>Same as Bill To",
                  ParagraphStyle('AddressRight', parent=normal_style,
                                 fontSize=10, leading=15, alignment=TA_RIGHT))
    ]]
    addr_table = Table(addr_data, colWidths=[90*mm, 90*mm])
    addr_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), address_line),
        ('BOX', (0, 0), (-1, -1), 0.5, HexColor('#c5cae9')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, HexColor('#c5cae9')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(addr_table)
    elements.append(Spacer(1, 4*mm))

    header_color = HexColor('#1a237e')
    alt_row = HexColor('#f5f5f5')
    products = data['products']
    table_data = [
        ['#', 'Product Name', 'Product Code', 'QTY', 'Rate', 'Amount']
    ]
    for i, p in enumerate(products, 1):
        qty = int(p['qty'])
        rate = float(p['rate'])
        amount = float(p['amount'])
        table_data.append([
            str(i), p['productName'], p['productCode'],
            str(qty), f"${rate:.2f}", f"${amount:.2f}"
        ])

    subtotal = sum(float(p['amount']) for p in products)
    tax = round(subtotal * 0.10, 2)
    grand_total = round(subtotal + tax, 2)

    col_widths = [10*mm, 40*mm, 35*mm, 18*mm, 25*mm, 30*mm]
    product_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    product_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), header_color),
        ('TEXTCOLOR', (0, 0), (-1, 0), HexColor('#ffffff')),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('ALIGN', (1, 1), (1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#cccccc')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [None, alt_row]),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    elements.append(product_table)
    elements.append(Spacer(1, 3*mm))

    total_data = [
        ['', '', '', '', 'Subtotal:', f"${subtotal:.2f}"],
        ['', '', '', '', 'GST (10%):', f"${tax:.2f}"],
        ['', '', '', '', 'Grand Total:', f"${grand_total:.2f}"],
    ]
    total_widths = [10*mm, 40*mm, 35*mm, 18*mm, 25*mm, 30*mm]
    total_table = Table(total_data, colWidths=total_widths)
    total_table.setStyle(TableStyle([
        ('ALIGN', (4, 0), (5, -1), 'RIGHT'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('LINEABOVE', (4, 2), (5, 2), 1.5, header_color),
        ('FONTNAME', (4, 2), (5, 2), 'Helvetica-Bold'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    elements.append(total_table)
    elements.append(Spacer(1, 6*mm))

    barcode_items = []
    for p in products:
        barcode_path = generate_barcode_image(p['productCode'])
        barcode_items.append([
            Image(barcode_path, width=30*mm, height=12*mm),
            Paragraph(f"<b>{p['productCode']}</b><br/>{p['productName']}",
                      ParagraphStyle('BcText', parent=small_style, fontSize=8, alignment=TA_CENTER))
        ])

    barcode_table = Table(barcode_items, colWidths=[40*mm, 50*mm])
    barcode_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOX', (0, 0), (-1, -1), 0.5, HexColor('#cccccc')),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    wrapper = [[barcode_table]]
    outer = Table(wrapper, colWidths=[180*mm])
    outer.setStyle(TableStyle([
        ('BOX', (0, 0), (-1, -1), 0.5, HexColor('#e0e0e0')),
        ('BACKGROUND', (0, 0), (-1, -1), HexColor('#fafafa')),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(outer)
    elements.append(Spacer(1, 4*mm))

    footer_style = ParagraphStyle(
        'Footer', parent=small_style,
        fontSize=8, textColor=HexColor('#999999'),
        alignment=TA_CENTER
    )
    elements.append(Paragraph(
        "This is a computer-generated invoice. | Terms: Payment due within 30 days. | "
        "Thank you for your business!",
        footer_style
    ))

    doc.build(elements)
    return filepath, invoice_no


@app.route("/api/generate-invoice", methods=["POST"])
def generate_invoice():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    required = ["customerName", "customerMobile", "address", "products"]
    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    if not data["products"]:
        return jsonify({"error": "At least one product is required"}), 400

    try:
        pdf_path, invoice_no = create_invoice_pdf(data)
        filename = os.path.basename(pdf_path)
        return jsonify({
            "invoiceNo": invoice_no,
            "filename": filename,
            "url": f"/api/invoice/{filename}"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/invoice/<filename>")
def get_invoice(filename):
    filepath = os.path.join(OUTPUT_DIR, "invoices", filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "Invoice not found"}), 404
    preview = request.args.get("preview", "0") == "1"
    return send_file(filepath, as_attachment=not preview,
                     download_name=filename, mimetype="application/pdf")


@app.route("/api/barcode/<product_code>")
def get_barcode(product_code):
    try:
        filepath = generate_barcode_image(product_code)
        return send_file(filepath, mimetype="image/png")
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
