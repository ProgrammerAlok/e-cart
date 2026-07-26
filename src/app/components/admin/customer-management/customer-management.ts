import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort, Sort, SortDirection } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { CustomerService } from '../../../services/customer.service';
import { Customer } from '../../../models/customer.model';

@Component({
  selector: 'app-customer-management',
  imports: [FormsModule, MatTableModule, MatSortModule, MatPaginatorModule],
  templateUrl: './customer-management.html',
})
export class CustomerManagement implements OnInit {
  private customerService = inject(CustomerService);
  private router = inject(Router);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<Customer>([]);
  displayedColumns = ['name', 'email', 'phone', 'city', 'joined', 'actions'];

  customers = signal<Customer[]>([]);
  loading = signal(true);
  error = signal('');

  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);
  sortField = signal('name');
  sortDirection = signal<SortDirection>('asc');
  searchText = signal('');

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading.set(true);
    this.error.set('');

    const sort = `${this.sortField()},${this.sortDirection()}`;
    const params: Record<string, unknown> = {
      page: this.currentPage(),
      size: this.pageSize(),
      sort,
    };
    if (this.searchText()) {
      params['searchText'] = this.searchText();
    }

    this.customerService.getCustomers(params as Parameters<typeof this.customerService.getCustomers>[0]).subscribe({
      next: (data) => {
        this.customers.set(data.content);
        this.dataSource.data = data.content;
        this.totalPages.set(data.totalPages);
        this.totalElements.set(data.totalElements);
        this.loading.set(false);
      },
      error: (err: { error?: { message?: string } }) => {
        this.error.set(err.error?.message || 'Failed to load customers');
        this.loading.set(false);
      },
    });
  }

  onSearch(): void {
    this.currentPage.set(0);
    this.loadCustomers();
  }

  onSortChange(sort: Sort): void {
    this.sortField.set(sort.active || 'name');
    this.sortDirection.set((sort.direction || 'asc') as SortDirection);
    this.loadCustomers();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadCustomers();
  }

  viewCustomer(customer: Customer): void {
    this.router.navigate(['/admin/customers', customer.id]);
  }

  formatDate(date: string): string {
    if (!date) return '\u2014';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}
