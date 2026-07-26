import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { Product, ProductStatus } from '../../../models/product.model';
import { ProductForm } from '../product-form/product-form';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule, ProductForm, ConfirmDialog],
  templateUrl: './dashboard.html',
})
export class AdminDashboard implements OnInit {
  private productService = inject(ProductService);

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
  sortField = signal<'productName' | 'categoryName' | 'price' | 'quantityAvailable' | 'createdAt'>('createdAt');
  sortDirection = signal<'asc' | 'desc'>('desc');

  products = computed(() => {
    let list = [...this.allProducts()];

    if (this.searchText()) {
      const term = this.searchText().toLowerCase();
      list = list.filter(
        (p) =>
          p.productName.toLowerCase().includes(term) ||
          p.categoryName.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    if (this.filterStatus()) {
      list = list.filter((p) => p.productStatus === this.filterStatus());
    }

    const field = this.sortField();
    const dir = this.sortDirection();
    list.sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return dir === 'desc' ? -cmp : cmp;
    });

    return list;
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');
    this.productService.getAll().subscribe({
      next: (data) => {
        this.allProducts.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load products');
        this.loading.set(false);
      },
    });
  }

  onSort(field: typeof this.sortField extends () => infer R ? R : never): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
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
