import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Product, CreateProductRequest } from '../models/product.model';
import { DUMMY_PRODUCTS } from '../data/dummy-data';

@Injectable({ providedIn: 'root' })
export class ProductService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/products';

  // TODO: Remove when real API is connected
  private products: Product[] = [...DUMMY_PRODUCTS];

  // TODO: Replace with this.http.get<Product[]>(this.apiUrl) when backend is ready
  getAll(): Observable<Product[]> {
    return of(this.products.filter((p) => !p.isDeleted)).pipe(delay(300));
  }

  // TODO: Replace with this.http.get<Product>(`${this.apiUrl}/${id}`) when backend is ready
  getById(id: string): Observable<Product> {
    const product = this.products.find((p) => p.productId === id);
    if (!product) {
      return throwError(() => new Error('Product not found'));
    }
    return of(product).pipe(delay(200));
  }

  // TODO: Replace with this.http.post<Product>(this.apiUrl, request) when backend is ready
  create(request: CreateProductRequest): Observable<Product> {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...request,
      productId: crypto.randomUUID(),
      categoryName: '',
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    };
    this.products = [...this.products, newProduct];
    return of(newProduct).pipe(delay(400));
  }

  // TODO: Replace with this.http.put<Product>(`${this.apiUrl}/${id}`, request) when backend is ready
  update(id: string, request: CreateProductRequest): Observable<Product> {
    const now = new Date().toISOString();
    const updated: Product = {
      ...request,
      productId: id,
      categoryName: '',
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    };
    this.products = this.products.map((p) => (p.productId === id ? updated : p));
    return of(updated).pipe(delay(400));
  }

  // TODO: Replace with this.http.delete<void>(`${this.apiUrl}/${id}`) when backend is ready
  delete(id: string): Observable<void> {
    this.products = this.products.map((p) =>
      p.productId === id ? { ...p, isDeleted: true, updatedAt: new Date().toISOString() } : p
    );
    return of(undefined).pipe(delay(300));
  }

  // TODO: Replace with this.http.patch<Product>(`${this.apiUrl}/${id}/toggle-active`, {}) when backend is ready
  toggleActive(id: string): Observable<Product> {
    const product = this.products.find((p) => p.productId === id);
    if (!product) {
      return throwError(() => new Error('Product not found'));
    }
    const updated: Product = {
      ...product,
      productStatus: product.productStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      updatedAt: new Date().toISOString(),
    };
    this.products = this.products.map((p) => (p.productId === id ? updated : p));
    return of(updated).pipe(delay(300));
  }

  // TODO: Replace with this.http.post<Product[]>(`${this.apiUrl}/bulk`, requests) when backend is ready
  bulkCreate(requests: CreateProductRequest[]): Observable<Product[]> {
    const now = new Date().toISOString();
    const newProducts: Product[] = requests.map((request) => ({
      ...request,
      productId: crypto.randomUUID(),
      categoryName: '',
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    }));
    this.products = [...this.products, ...newProducts];
    return of(newProducts).pipe(delay(600));
  }
}
