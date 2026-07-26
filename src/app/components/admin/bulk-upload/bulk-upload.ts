import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import * as XLSX from 'xlsx';
import { ProductService } from '../../../services/product.service';
import { CreateProductRequest } from '../../../models/product.model';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

interface ParsedProduct {
  productName: string;
  description: string;
  price: number;
  quantityAvailable: number;
  categoryId: string;
  imageUrl: string;
  productStatus: 'ACTIVE' | 'INACTIVE';
  _valid: boolean;
  _errors: string[];
}

@Component({
  selector: 'app-bulk-upload',
  imports: [ConfirmDialog, MatTableModule],
  templateUrl: './bulk-upload.html',
})
export class BulkUpload {
  private productService = inject(ProductService);
  private router = inject(Router);

  parsedProducts = signal<ParsedProduct[]>([]);
  loading = signal(false);
  importing = signal(false);
  error = signal('');
  success = signal('');
  fileName = signal('');
  showImportConfirm = signal(false);

  dataSource = new MatTableDataSource<ParsedProduct>([]);
  displayedColumns = ['index', 'productName', 'description', 'price', 'quantity', 'categoryId', 'image', 'status', 'errors'];

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    this.fileName.set(file.name);
    this.loading.set(true);
    this.error.set('');
    this.parsedProducts.set([]);

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

        if (jsonData.length === 0) {
          this.error.set('The spreadsheet is empty or has no valid data rows.');
          this.loading.set(false);
          return;
        }

        const products: ParsedProduct[] = jsonData.map((row) => {
          const errors: string[] = [];

          const productName = String(row['productName'] ?? row['Product Name'] ?? row['name'] ?? '').trim();
          const description = String(row['description'] ?? row['Description'] ?? '').trim();
          const price = Number(row['price'] ?? row['Price'] ?? 0);
          const quantityAvailable = Number(row['quantityAvailable'] ?? row['Quantity'] ?? row['stock'] ?? 0);
          const categoryId = String(row['categoryId'] ?? row['Category ID'] ?? row['category'] ?? '').trim();
          const imageUrl = String(row['imageUrl'] ?? row['Image URL'] ?? row['image'] ?? '').trim();
          const statusRaw = String(row['productStatus'] ?? row['Status'] ?? 'ACTIVE').trim().toUpperCase();
          const productStatus: 'ACTIVE' | 'INACTIVE' = statusRaw === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';

          if (!productName) errors.push('Product name is required');
          if (productName.length > 100) errors.push('Product name must be 100 characters or less');
          if (!description) errors.push('Description is required');
          if (description.length < 10) errors.push('Description must be at least 10 characters');
          if (isNaN(price) || price <= 0) errors.push('Price must be a positive number');
          if (isNaN(quantityAvailable) || quantityAvailable < 0) errors.push('Quantity must be 0 or more');
          if (!categoryId) errors.push('Category ID is required');
          if (!imageUrl) errors.push('Image URL is required');

          return {
            productName,
            description,
            price,
            quantityAvailable,
            categoryId,
            imageUrl,
            productStatus,
            _valid: errors.length === 0,
            _errors: errors,
          };
        });

        this.parsedProducts.set(products);
        this.dataSource.data = products;
      } catch {
        this.error.set('Failed to parse the spreadsheet. Please check the file format.');
      }
      this.loading.set(false);
    };

    reader.readAsArrayBuffer(file);
    input.value = '';
  }

  get validCount(): number {
    return this.parsedProducts().filter((p) => p._valid).length;
  }

  get invalidCount(): number {
    return this.parsedProducts().filter((p) => !p._valid).length;
  }

  openImportConfirm(): void {
    if (this.validCount === 0) return;
    this.showImportConfirm.set(true);
  }

  confirmImport(): void {
    this.showImportConfirm.set(false);
    this.importing.set(true);
    this.error.set('');

    const validProducts: CreateProductRequest[] = this.parsedProducts()
      .filter((p) => p._valid)
      .map((p) => ({
        productName: p.productName,
        description: p.description,
        price: p.price,
        quantityAvailable: p.quantityAvailable,
        categoryId: p.categoryId,
        imageUrl: p.imageUrl,
        productStatus: p.productStatus,
      }));

    this.productService.bulkCreate(validProducts).subscribe({
      next: (created) => {
        this.importing.set(false);
        this.success.set(`${created.length} products imported successfully`);
        this.parsedProducts.set([]);
        this.fileName.set('');
      },
      error: (err: { error?: { message?: string } }) => {
        this.importing.set(false);
        this.error.set(err.error?.message || 'Failed to import products');
      },
    });
  }

  cancelImport(): void {
    this.showImportConfirm.set(false);
  }

  clearAll(): void {
    this.parsedProducts.set([]);
    this.fileName.set('');
    this.error.set('');
    this.success.set('');
  }

  downloadTemplate(): void {
    const headers = ['productName', 'description', 'price', 'quantityAvailable', 'categoryId', 'imageUrl', 'productStatus'];
    const exampleRow = ['Wireless Mouse', 'Ergonomic wireless mouse with 2.4GHz connection', 29.99, 150, 'cat-uuid-here', 'https://example.com/mouse.jpg', 'ACTIVE'];
    const ws = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'product_import_template.xlsx');
  }

  goToProducts(): void {
    this.router.navigate(['/admin/products']);
  }
}
