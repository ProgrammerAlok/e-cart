import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Address } from '../../models/address.model';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-address',
  imports: [FormsModule, RouterLink],
  templateUrl: './address.html',
})
export class AddressForm implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  fullName = signal('');
  phone = signal('');
  street = signal('');
  city = signal('');
  state = signal('');
  zipCode = signal('');
  country = signal('');
  error = signal('');
  loading = signal(false);

  ngOnInit(): void {
    const saved = this.loadAddress();
    if (saved) {
      this.fullName.set(saved.fullName);
      this.phone.set(saved.phone);
      this.street.set(saved.street);
      this.city.set(saved.city);
      this.state.set(saved.state);
      this.zipCode.set(saved.zipCode);
      this.country.set(saved.country);
    } else {
      const user = this.auth.user();
      if (user) {
        this.fullName.set(user.name);
      }
    }
  }

  onSubmit(): void {
    this.error.set('');

    if (!this.fullName() || !this.street() || !this.city() || !this.state() || !this.zipCode() || !this.country()) {
      this.error.set('Please fill in all required fields');
      return;
    }

    const address: Address = {
      fullName: this.fullName(),
      phone: this.phone(),
      street: this.street(),
      city: this.city(),
      state: this.state(),
      zipCode: this.zipCode(),
      country: this.country(),
    };

    this.saveAddress(address);
    this.toast.show('Address saved');
    this.router.navigate(['/checkout']);
  }

  private saveAddress(address: Address): void {
    localStorage.setItem('shippingAddress', JSON.stringify(address));
  }

  private loadAddress(): Address | null {
    const data = localStorage.getItem('shippingAddress');
    return data ? JSON.parse(data) : null;
  }
}
