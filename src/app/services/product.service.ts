import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Product } from '../models/product.model';
import { DUMMY_PRODUCTS } from '../data/dummy-data';

@Injectable({ providedIn: 'root' })
export class ProductService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/products';

  // TODO: Remove when real API is connected
  private products: Product[] = [...DUMMY_PRODUCTS];

  constructor() {}

  // TODO: Replace with this.http.get<Product[]>(this.apiUrl) when backend is ready
  getAll(): Observable<Product[]> {
    return of(this.products).pipe(delay(300));
  }

  // TODO: Replace with this.http.get<Product>(`${this.apiUrl}/${id}`) when backend is ready
  getById(id: number): Observable<Product> {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      return throwError(() => new Error('Product not found'));
    }
    return of(product).pipe(delay(200));
  }

  // TODO: Replace with this.http.post<Product>(this.apiUrl, product) when backend is ready
  create(product: Product): Observable<Product> {
    const newProduct: Product = {
      ...product,
      id: Math.max(0, ...this.products.map((p) => p.id)) + 1,
    };
    this.products = [...this.products, newProduct];
    return of(newProduct).pipe(delay(400));
  }

  // TODO: Replace with this.http.put<Product>(`${this.apiUrl}/${id}`, product) when backend is ready
  update(id: number, product: Product): Observable<Product> {
    this.products = this.products.map((p) => (p.id === id ? { ...product, id } : p));
    return of({ ...product, id }).pipe(delay(400));
  }

  // TODO: Replace with this.http.delete<void>(`${this.apiUrl}/${id}`) when backend is ready
  delete(id: number): Observable<void> {
    this.products = this.products.filter((p) => p.id !== id);
    return of(undefined).pipe(delay(300));
  }

  // TODO: Replace with this.http.patch<Product>(`${this.apiUrl}/${id}/toggle-active`, {}) when backend is ready
  toggleActive(id: number): Observable<Product> {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      return throwError(() => new Error('Product not found'));
    }
    const updated = { ...product, active: !product.active };
    this.products = this.products.map((p) => (p.id === id ? updated : p));
    return of(updated).pipe(delay(300));
  }
}
