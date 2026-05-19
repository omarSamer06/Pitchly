from pathlib import Path
import re

path = Path(__file__).resolve().parent.parent / "src/pages/invoices/InvoiceDetailPage.jsx"
text = path.read_text(encoding="utf-8")

token = "___BODY___"
body_path = Path(__file__).parent / "invoice_detail_body.txt"
body_path.write_text(
    token
    + "\n",
    encoding="utf-8",
)
print("use manual body file")
