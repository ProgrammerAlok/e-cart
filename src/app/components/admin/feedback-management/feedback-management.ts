import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { Review } from '../../../models/feedback.model';
import { FeedbackService } from '../../../services/feedback.service';

@Component({
  selector: 'app-feedback-management',
  imports: [NgFor, NgIf, DatePipe],
  templateUrl: './feedback-management.html',
})
export class FeedbackManagement implements OnInit {
  reviews = signal<Review[]>([]);
  filter = signal<'all' | 'unresolved' | 'priority'>('all');

  constructor(private feedbackService: FeedbackService) {}

  ngOnInit() {
    this.feedbackService.getAll().subscribe((data) => this.reviews.set(data));
  }

  get filteredReviews(): Review[] {
    const f = this.filter();
    if (f === 'all') return this.reviews();
    return this.reviews().filter((r) => r.status === f);
  }

  respond(review: Review, textarea: HTMLTextAreaElement) {
    const text = textarea.value.trim();
    if (!text) return;
    this.feedbackService.respond(review.id, text).subscribe((updated) => {
      if (updated) {
        this.reviews.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
        textarea.value = '';
      }
    });
  }

  dismiss(id: string) {
    this.feedbackService.dismiss(id).subscribe(() => {
      this.reviews.update((list) => list.filter((r) => r.id !== id));
    });
  }

  setFilter(f: 'all' | 'unresolved' | 'priority') {
    this.filter.set(f);
  }

  starFill(rating: number, star: number): 0 | 1 {
    return star <= rating ? 1 : 0;
  }
}
