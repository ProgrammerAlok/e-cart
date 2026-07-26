import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { OrderService } from '../../../services/order.service';
import { AdminOrder, AdminOrderItem, AdminOrderStatus } from '../../../models/order.model';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-order-detail',
  imports: [FormsModule, ConfirmDialog, MatTableModule],
  templateUrl: './order-detail.html',
})
export class OrderDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orderService = inject(OrderService);

  order = signal<AdminOrder | null>(null);
  loading = signal(true);
  error = signal('');
  success = signal('');

  dataSource = new MatTableDataSource<AdminOrderItem>([]);
  displayedColumns = ['product', 'price', 'qty', 'subtotal'];

  showStatusConfirm = signal(false);
  pendingNewStatus = signal<AdminOrderStatus>('CONFIRMED');
  cancellationReason = signal('');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrder(id);
    } else {
      this.error.set('Order ID not provided');
      this.loading.set(false);
    }
  }

  loadOrder(id: string): void {
    this.loading.set(true);
    this.orderService.getAdminOrderById(id).subscribe({
      next: (data) => {
        this.order.set(data);
        this.dataSource.data = data.items;
        this.loading.set(false);
      },
      error: (err: { error?: { message?: string } }) => {
        this.error.set(err.error?.message || 'Failed to load order');
        this.loading.set(false);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/orders']);
  }

  openStatusUpdate(newStatus: AdminOrderStatus): void {
    this.pendingNewStatus.set(newStatus);
    this.cancellationReason.set('');
    this.showStatusConfirm.set(true);
  }

  confirmStatusUpdate(): void {
    const o = this.order();
    if (!o) return;
    this.showStatusConfirm.set(false);
    this.orderService
      .updateOrderStatus(o.orderId, this.pendingNewStatus(), this.cancellationReason() || undefined)
      .subscribe({
        next: (updated) => {
          this.order.set(updated);
          this.success.set(`Order status updated to ${this.pendingNewStatus().replace('_', ' ')}`);
          setTimeout(() => this.success.set(''), 3000);
        },
        error: (err: { error?: { message?: string } }) => {
          this.error.set(err.error?.message || 'Failed to update order status');
        },
      });
  }

  cancelStatusUpdate(): void {
    this.showStatusConfirm.set(false);
    this.cancellationReason.set('');
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_TRANSIT':
        return 'bg-purple-100 text-purple-800';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getAvailableStatuses(current: AdminOrderStatus): AdminOrderStatus[] {
    switch (current) {
      case 'CONFIRMED':
        return ['IN_TRANSIT', 'CANCELLED'];
      case 'IN_TRANSIT':
        return ['DELIVERED', 'CANCELLED'];
      case 'DELIVERED':
        return [];
      case 'CANCELLED':
        return [];
      default:
        return [];
    }
  }

  formatDate(date: string): string {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
