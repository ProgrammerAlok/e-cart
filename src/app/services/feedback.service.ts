import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Review } from '../models/feedback.model';
import { DUMMY_REVIEWS } from '../data/dummy-data';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/reviews';

  // TODO: Remove when real API is connected
  private reviews: Review[] = [...DUMMY_REVIEWS];

  getAll(): Observable<Review[]> {
    return of(this.reviews).pipe(delay(300));
  }

  getById(id: string): Observable<Review | undefined> {
    return of(this.reviews.find((r) => r.id === id)).pipe(delay(200));
  }

  respond(id: string, response: string): Observable<Review | undefined> {
    const now = new Date().toISOString();
    this.reviews = this.reviews.map((r) =>
      r.id === id
        ? { ...r, adminResponse: response, respondedAt: now, status: 'responded' as const }
        : r,
    );
    return of(this.reviews.find((r) => r.id === id)).pipe(delay(300));
  }

  dismiss(id: string): Observable<void> {
    this.reviews = this.reviews.filter((r) => r.id !== id);
    return of(undefined).pipe(delay(200));
  }
}
