import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { PaymentRequest, PaymentResponse } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/payments';

  constructor() {}

  // TODO: Replace with this.http.post<PaymentResponse>(`${this.apiUrl}/process`, request) when backend is ready
  processPayment(request: PaymentRequest): Observable<PaymentResponse> {
    const response: PaymentResponse = {
      success: true,
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      message: `Payment of $${request.amount.toFixed(2)} processed successfully via ${request.paymentMethod}`,
    };

    return of(response).pipe(delay(800));
  }
}
