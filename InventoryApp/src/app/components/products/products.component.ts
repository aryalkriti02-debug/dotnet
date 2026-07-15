import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/inventory.models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  
  // Search / Filters
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];

  // Modal / Form state
  showFormModal = false;
  isEditMode = false;
  modalTitle = 'Add New Product';
  errorMessage = '';
  successMessage = '';

  // Form Fields
  productIdToEdit: number | null = null;
  productName = '';
  unit = '';
  category = '';
  mrp: number = 0;
  
  // Image selection
  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;

  isLoading = true;

  constructor(
    private productService: ProductService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.productService.getProducts().subscribe({
      next: (data) => {
        try {
          this.products = Array.isArray(data) ? data : [];
          this.applyFilters();
          this.extractCategories();
        } catch (e) {
          console.error('Error processing products list:', e);
        } finally {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Failed to load products:', err);
        this.isLoading = false;
      }
    });
  }

  extractCategories() {
    const cats = this.products.map(p => p.category).filter(c => !!c);
    this.categories = Array.from(new Set(cats));
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(p => {
      const matchesSearch = p.productName.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                            p.productCode.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                            p.category.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesCategory = !this.selectedCategory || p.category === this.selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  onCategoryFilterChange() {
    this.applyFilters();
  }

  openAddModal() {
    this.isEditMode = false;
    this.modalTitle = 'Add New Product';
    this.resetForm();
    this.showFormModal = true;
  }

  openEditModal(product: Product) {
    this.isEditMode = true;
    this.modalTitle = `Edit Product: ${product.productCode}`;
    this.productIdToEdit = product.id;
    this.productName = product.productName;
    this.unit = product.unit;
    this.category = product.category;
    this.mrp = product.mrp;
    this.selectedFile = null;
    this.imagePreview = product.productImage ? `http://localhost:5122${product.productImage}` : null;
    this.errorMessage = '';
    this.successMessage = '';
    this.showFormModal = true;
  }

  resetForm() {
    this.productIdToEdit = null;
    this.productName = '';
    this.unit = '';
    this.category = '';
    this.mrp = 0;
    this.selectedFile = null;
    this.imagePreview = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeModal() {
    this.showFormModal = false;
    this.resetForm();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      // File preview
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (!this.productName.trim() || !this.unit.trim() || !this.category.trim() || this.mrp <= 0) {
      this.errorMessage = 'Please fill out all fields correctly. MRP must be greater than zero.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    const formData = new FormData();
    formData.append('productName', this.productName);
    formData.append('unit', this.unit);
    formData.append('category', this.category);
    formData.append('mrp', this.mrp.toString());
    
    if (this.selectedFile) {
      formData.append('productImage', this.selectedFile);
    }

    if (this.isEditMode && this.productIdToEdit) {
      this.productService.updateProduct(this.productIdToEdit, formData).subscribe({
        next: (updatedProduct) => {
          this.successMessage = 'Product updated successfully!';
          setTimeout(() => {
            this.closeModal();
            this.loadProducts();
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error || 'Failed to update product.';
        }
      });
    } else {
      this.productService.createProduct(formData).subscribe({
        next: (newProduct) => {
          this.successMessage = `Product created successfully! Code: ${newProduct.productCode}`;
          setTimeout(() => {
            this.closeModal();
            this.loadProducts();
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error || 'Failed to create product.';
        }
      });
    }
  }

  onDeleteProduct(product: Product) {
    if (confirm(`Are you sure you want to delete product '${product.productName}' (${product.productCode})?`)) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.products = this.products.filter(p => p.id !== product.id);
          this.applyFilters();
          this.extractCategories();
        },
        error: (err) => {
          alert(err.error || 'Failed to delete product. It may have transaction records.');
        }
      });
    }
  }
}
