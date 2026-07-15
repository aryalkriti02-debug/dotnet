import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService } from '../../services/stock.service';
import { StockReportItem, TransactionHistory } from '../../models/inventory.models';

@Component({
  selector: 'app-stock-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-report.component.html',
  styleUrls: ['./stock-report.component.css']
})
export class StockReportComponent implements OnInit {
  reportItems: StockReportItem[] = [];
  filteredItems: StockReportItem[] = [];
  
  // Search / Filters
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  stockFilter: 'all' | 'instock' | 'low' | 'outofstock' = 'all';

  // Transaction history modal
  showHistoryModal = false;
  selectedProductName = '';
  selectedProductCode = '';
  selectedProductHistory: TransactionHistory[] = [];
  isLoadingHistory = false;

  isLoading = true;

  constructor(private stockService: StockService) {}

  ngOnInit() {
    this.loadReport();
  }

  loadReport() {
    this.isLoading = true;
    this.stockService.getStockReport().subscribe({
      next: (data) => {
        try {
          this.reportItems = Array.isArray(data) ? data : [];
          this.extractCategories();
          this.applyFilters();
        } catch (e) {
          console.error('Error processing stock report:', e);
        } finally {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Failed to load stock report:', err);
        this.isLoading = false;
      }
    });
  }

  extractCategories() {
    const cats = this.reportItems.map(item => item.category).filter(c => !!c);
    this.categories = Array.from(new Set(cats));
  }

  applyFilters() {
    this.filteredItems = this.reportItems.filter(item => {
      // Search
      const matchesSearch = item.productName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            item.productCode.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            item.category.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Category filter
      const matchesCategory = !this.selectedCategory || item.category === this.selectedCategory;

      // Stock status filter
      let matchesStock = true;
      if (this.stockFilter === 'instock') {
        matchesStock = item.netStock >= 10;
      } else if (this.stockFilter === 'low') {
        matchesStock = item.netStock > 0 && item.netStock < 10;
      } else if (this.stockFilter === 'outofstock') {
        matchesStock = item.netStock === 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }

  onFilterChange() {
    this.applyFilters();
  }

  openHistoryModal(item: StockReportItem) {
    this.selectedProductName = item.productName;
    this.selectedProductCode = item.productCode;
    this.selectedProductHistory = [];
    this.isLoadingHistory = true;
    this.showHistoryModal = true;

    this.stockService.getProductTransactions(item.productId).subscribe({
      next: (history) => {
        this.selectedProductHistory = history;
        this.isLoadingHistory = false;
      },
      error: () => {
        this.isLoadingHistory = false;
      }
    });
  }

  closeHistoryModal() {
    this.showHistoryModal = false;
    this.selectedProductHistory = [];
  }
}
