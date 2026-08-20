import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Item, ItemService } from './item.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  items: Item[] = [];
  form: Item = {
    name: '',
    description: ''
  };
  editingId: number | null = null;
  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(private itemService: ItemService) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.loading = true;
    this.errorMessage = '';

    this.itemService.getItems().subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to load items from the server.';
      }
    });
  }

  onSubmit(): void {
    if (!this.form.name.trim() || !this.form.description.trim()) {
      this.errorMessage = 'Name and description are required.';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const payload = {
      name: this.form.name.trim(),
      description: this.form.description.trim()
    };

    const request = this.editingId !== null
      ? this.itemService.updateItem(this.editingId, payload)
      : this.itemService.createItem(payload);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId !== null ? 'Item updated successfully.' : 'Item added successfully.';
        this.resetForm();
        this.loadItems();
      },
      error: () => {
        this.submitting = false;
        this.errorMessage = 'Something went wrong while saving the item.';
      },
      complete: () => {
        this.submitting = false;
      }
    });
  }

  editItem(item: Item): void {
    this.editingId = item.id ?? null;
    this.form = {
      name: item.name,
      description: item.description
    };
    this.errorMessage = '';
    this.successMessage = 'Editing selected item.';
  }

  deleteItem(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this item?');

    if (!confirmed) {
      return;
    }

    this.itemService.deleteItem(id).subscribe({
      next: () => {
        this.successMessage = 'Item deleted successfully.';
        this.loadItems();
        if (this.editingId === id) {
          this.resetForm();
        }
      },
      error: () => {
        this.errorMessage = 'Could not delete the item.';
      }
    });
  }

  resetForm(): void {
    this.form = { name: '', description: '' };
    this.editingId = null;
    this.submitting = false;
    this.successMessage = '';
  }
}
