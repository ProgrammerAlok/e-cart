import { Component, inject, OnInit, signal } from '@angular/core';
import { OrderService } from '../../services/order.service';
import { AdminOrder } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  imports: [],
  templateUrl: './orders.html',
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<AdminOrder[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.orderService.getCustomerOrders().subscribe({
      next: (data) => {
        this.orders.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load orders');
        this.loading.set(false);
      },
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'IN_TRANSIT': return 'bg-purple-100 text-purple-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  formatDate(date: string): string {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  downloadInvoice(order: AdminOrder): void {
    const items = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb">${item.productName}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:center">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right">$${item.price.toFixed(2)}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600">$${item.subTotal.toFixed(2)}</td>
        </tr>`
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice #${order.orderId.substring(0, 8)}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; color: #1f2937; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #4f46e5; }
          .brand { font-size: 28px; font-weight: 700; color: #4f46e5; }
          .invoice-title { font-size: 14px; color: #6b7280; margin-top: 4px; }
          .info { text-align: right; }
          .info p { margin: 2px 0; font-size: 14px; color: #6b7280; }
          .info strong { color: #1f2937; }
          .section { margin-bottom: 24px; }
          .section h3 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { background: #f3f4f6; padding: 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em; }
          th:nth-child(2) { text-align: center; }
          th:nth-child(3), th:nth-child(4) { text-align: right; }
          .total-row td { padding: 12px 10px; font-size: 18px; font-weight: 700; color: #4f46e5; border-top: 2px solid #4f46e5; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af; }
          .status { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
          @media print { body { margin: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">E-Cart</div>
            <div class="invoice-title">INVOICE</div>
          </div>
          <div class="info">
            <p><strong>Order #${order.orderId.substring(0, 8)}</strong></p>
            <p>Date: ${new Date(order.orderDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p>Status: <span class="status" style="background:#dbeafe;color:#1e40af">${order.orderStatus.replace('_', ' ')}</span></p>
          </div>
        </div>

        <div class="section">
          <h3>Items</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${items}
              <tr class="total-row">
                <td colspan="3" style="text-align:right;padding-right:10px">Total</td>
                <td style="text-align:right;padding-right:10px">$${order.totalAmount.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <h3>Shipping Address</h3>
          <p>${order.shippingAddress}</p>
        </div>

        <div class="footer">
          <p>Thank you for shopping with E-Cart!</p>
          <p>This is a computer-generated invoice. No signature required.</p>
        </div>
      </body>
      </html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      win.onload = () => {
        win.print();
      };
    }
    URL.revokeObjectURL(url);
  }
}
