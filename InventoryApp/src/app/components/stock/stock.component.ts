import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService } from '../../services/stock.service';
import { ProductService } from '../../services/product.service';
import { Product, StockReportItem, TransactionHistory } from '../../models/inventory.models';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.css']
})
export class StockComponent implements OnInit {
  products: Product[] = [];
  stockReport: StockReportItem[] = [];
  transactions: TransactionHistory[] = [];
  
  // Form fields
  selectedProductId: number | null = null;
  quantity = 1;
  type: 'IN' | 'OUT' = 'IN';
  remarks = '';

  // Validation / Helper fields
  selectedProductStock: number | null = null;
  selectedProductUnit = '';
  errorMessage = '';
  successMessage = '';
  isLoading = true;
  isSubmitting = false;

  constructor(
    private stockService: StockService,
    private productService: ProductService
  ) {}

  ngOnInit() {
    this.loadProductsAndReport();
    this.loadTransactions();
  }

  loadProductsAndReport() {
    this.isLoading = true;
    this.stockService.getStockReport().subscribe({
      next: (report) => {
        try {
          const reportList = Array.isArray(report) ? report : [];
          this.stockReport = reportList;
          this.products = reportList.map(r => ({
            id: r.productId,
            productCode: r.productCode,
            productName: r.productName,
            unit: r.unit,
            category: r.category,
            mrp: r.mrp,
            productImage: r.productImage
          }));
          this.updateSelectedStockInfo();
        } catch (e) {
          console.error('Error processing stock report for logging:', e);
        } finally {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Failed to load stock report for logging:', err);
        this.isLoading = false;
      }
    });
  }

  loadTransactions() {
    this.stockService.getAllTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
      }
    });
  }

  onProductSelect() {
    this.updateSelectedStockInfo();
  }

  updateSelectedStockInfo() {
    if (!this.selectedProductId) {
      this.selectedProductStock = null;
      this.selectedProductUnit = '';
      return;
    }

    const reportItem = this.stockReport.find(item => item.productId === this.selectedProductId);
    if (reportItem) {
      this.selectedProductStock = reportItem.netStock;
      this.selectedProductUnit = reportItem.unit;
    }
  }

  onSubmit() {
    if (!this.selectedProductId || this.quantity <= 0) {
      this.errorMessage = 'Please select a product and enter a valid quantity.';
      return;
    }

    // In case of OUT, check local client stock
    if (this.type === 'OUT' && this.selectedProductStock !== null && this.selectedProductStock < this.quantity) {
      this.errorMessage = `Insufficient stock available. Current stock is ${this.selectedProductStock} ${this.selectedProductUnit}.`;
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;

    const payload = {
      productId: this.selectedProductId,
      quantity: this.quantity,
      type: this.type,
      remarks: this.remarks
    };

    this.stockService.logTransaction(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.successMessage = `Stock transaction logged successfully!`;
        this.quantity = 1;
        this.remarks = '';
        
        // Reload data
        this.loadProductsAndReport();
        this.loadTransactions();

        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error || 'Failed to log stock transaction.';
      }
    });
  }
}
