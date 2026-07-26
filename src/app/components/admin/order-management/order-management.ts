import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort, Sort, SortDirection } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { OrderService } from '../../../services/order.service';
import { AdminOrder, AdminOrderListResponse, AdminOrderStatus } from '../../../models/order.model';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-order-management',
  imports: [FormsModule, ConfirmDialog, MatTableModule, MatSortModule, MatPaginatorModule],
  templateUrl: './order-management.html',
})
export class OrderManagement implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<AdminOrder>([]);
  displayedColumns = ['orderId', 'customer', 'total', 'status', 'orderDate', 'actions'];

  orders = signal<AdminOrder[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');

  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);
  sortField = signal('orderDate');
  sortDirection = signal<SortDirection>('desc');

  filterStatus = signal<AdminOrderStatus | ''>('');
  searchText = signal('');

  showStatusConfirm = signal(false);
  pendingStatusOrder = signal<AdminOrder | null>(null);
  pendingNewStatus = signal<AdminOrderStatus>('CONFIRMED');
  cancellationReason = signal('');

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');

    const sort = `${this.sortField()},${this.sortDirection()}`;
    const params: Record<string, unknown> = {
      page: this.currentPage(),
      size: this.pageSize(),
      sort,
    };
    if (this.filterStatus()) {
      params['status'] = this.filterStatus();
    }
    if (this.searchText()) {
      params['searchText'] = this.searchText();
    }

    this.orderService.getAdminOrders(params as Parameters<typeof this.orderService.getAdminOrders>[0]).subscribe({
      next: (data: AdminOrderListResponse) => {
        this.orders.set(data.content);
        this.dataSource.data = data.content;
        this.totalPages.set(data.totalPages);
        this.totalElements.set(data.totalElements);
        this.loading.set(false);
      },
      error: (err: { error?: { message?: string } }) => {
        this.error.set(err.error?.message || 'Failed to load orders');
        this.loading.set(false);
      },
    });
  }

  onFilterChange(): void {
    this.currentPage.set(0);
    this.loadOrders();
  }

  onSearch(): void {
    this.currentPage.set(0);
    this.loadOrders();
  }

  onSortChange(sort: Sort): void {
    this.sortField.set(sort.active || 'orderDate');
    this.sortDirection.set((sort.direction || 'desc') as SortDirection);
    this.loadOrders();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadOrders();
  }

  viewOrder(order: AdminOrder): void {
    this.router.navigate(['/admin/orders', order.orderId]);
  }

  openStatusUpdate(order: AdminOrder, newStatus: AdminOrderStatus): void {
    this.pendingStatusOrder.set(order);
    this.pendingNewStatus.set(newStatus);
    this.cancellationReason.set('');
    this.showStatusConfirm.set(true);
  }

  confirmStatusUpdate(): void {
    const order = this.pendingStatusOrder();
    if (!order) return;
    this.showStatusConfirm.set(false);
    this.orderService
      .updateOrderStatus(order.orderId, this.pendingNewStatus(), this.cancellationReason() || undefined)
      .subscribe({
        next: () => {
          this.pendingStatusOrder.set(null);
          this.success.set(`Order status updated to ${this.pendingNewStatus()}`);
          this.loadOrders();
          setTimeout(() => this.success.set(''), 3000);
        },
        error: (err: { error?: { message?: string } }) => {
          this.pendingStatusOrder.set(null);
          this.error.set(err.error?.message || 'Failed to update order status');
        },
      });
  }

  cancelStatusUpdate(): void {
    this.showStatusConfirm.set(false);
    this.pendingStatusOrder.set(null);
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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
