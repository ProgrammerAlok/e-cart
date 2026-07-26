import { Component, inject, OnInit, signal, ViewChild, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { ProductService } from '../../../services/product.service';
import { Product, ProductStatus } from '../../../models/product.model';
import { ProductForm } from '../product-form/product-form';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule, ProductForm, ConfirmDialog, MatTableModule, MatSortModule],
  templateUrl: './dashboard.html',
})
export class AdminDashboard implements OnInit, AfterViewInit {
  private productService = inject(ProductService);

  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<Product>([]);
  displayedColumns = ['product', 'category', 'price', 'stock', 'status', 'created', 'actions'];

  allProducts = signal<Product[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  showForm = signal(false);
  editingProduct = signal<Product | null>(null);

  showDeleteConfirm = signal(false);
  pendingDeleteId = signal<string | null>(null);

  searchText = signal('');
  filterStatus = signal<ProductStatus | ''>('');

  ngOnInit(): void {
    this.dataSource.filterPredicate = (data, filter) => {
      const term = filter.toLowerCase();
      return (
        data.productName.toLowerCase().includes(term) ||
        data.categoryName.toLowerCase().includes(term) ||
        data.description.toLowerCase().includes(term)
      );
    };
    this.loadProducts();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');
    this.productService.getAll().subscribe({
      next: (data) => {
        this.allProducts.set(data);
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load products');
        this.loading.set(false);
      },
    });
  }

  onSearchChange(): void {
    this.dataSource.filter = this.searchText();
  }

  onFilterChange(): void {
    const status = this.filterStatus();
    const filtered = status ? this.allProducts().filter(p => p.productStatus === status) : [...this.allProducts()];
    this.dataSource.data = filtered;
    this.dataSource.filter = this.searchText();
  }

  openAddForm(): void {
    this.editingProduct.set(null);
    this.showForm.set(true);
  }

  openEditForm(product: Product): void {
    this.editingProduct.set(product);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingProduct.set(null);
  }

  onFormSaved(): void {
    this.closeForm();
    this.success.set(this.editingProduct() ? 'Product updated successfully' : 'Product created successfully');
    this.loadProducts();
    setTimeout(() => this.success.set(''), 3000);
  }

  onDelete(product: Product): void {
    this.pendingDeleteId.set(product.productId);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const id = this.pendingDeleteId();
    if (!id) return;
    this.showDeleteConfirm.set(false);
    this.productService.delete(id).subscribe({
      next: () => {
        this.pendingDeleteId.set(null);
        this.success.set('Product deleted successfully');
        this.loadProducts();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.pendingDeleteId.set(null);
        this.error.set(err.error?.message || 'Failed to delete product');
      },
    });
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.pendingDeleteId.set(null);
  }

  onToggleActive(product: Product): void {
    this.productService.toggleActive(product.productId).subscribe({
      next: () => {
        this.success.set(`Product ${product.productStatus === 'ACTIVE' ? 'deactivated' : 'activated'} successfully`);
        this.loadProducts();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update product');
      },
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}
