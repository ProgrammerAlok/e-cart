import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CustomerProfile } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  profile = signal<CustomerProfile | null>(null);
  form = signal<CustomerProfile | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  success = signal('');

  ngOnInit(): void {
    this.auth.getCustomerProfile().subscribe({
      next: (data) => {
        this.profile.set(data);
        this.form.set({ ...data });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load profile');
        this.loading.set(false);
      },
    });
  }

  updateField(field: keyof CustomerProfile, value: string): void {
    const current = this.form();
    if (current) {
      this.form.set({ ...current, [field]: value });
    }
  }

  onSubmit(): void {
    const data = this.form();
    if (!data) return;

    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.updateCustomerProfile(data).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.form.set({ ...updated });
        this.saving.set(false);
        this.success.set('Profile updated successfully');
        this.toast.show('Profile updated');
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Failed to update profile');
      },
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
