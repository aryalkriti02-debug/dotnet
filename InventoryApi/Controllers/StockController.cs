using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InventoryApi.Data;
using InventoryApi.Dtos;
using InventoryApi.Models;

namespace InventoryApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockController : ControllerBase
    {
        private readonly InventoryDbContext _context;

        public StockController(InventoryDbContext context)
        {
            _context = context;
        }

        [HttpPost("transaction")]
        public async Task<IActionResult> LogTransaction([FromBody] StockTransactionCreateDto dto)
        {
            if (dto.Quantity <= 0)
            {
                return BadRequest("Quantity must be greater than zero.");
            }

            if (dto.Type != "IN" && dto.Type != "OUT")
            {
                return BadRequest("Transaction type must be 'IN' or 'OUT'.");
            }

            var product = await _context.Products.FindAsync(dto.ProductId);
            if (product == null)
            {
                return NotFound("Product not found.");
            }

            // If stock OUT, verify we have sufficient stock
            if (dto.Type == "OUT")
            {
                var totalIn = await _context.StockTransactions
                    .Where(t => t.ProductId == dto.ProductId && t.Type == "IN")
                    .SumAsync(t => t.Quantity);

                var totalOut = await _context.StockTransactions
                    .Where(t => t.ProductId == dto.ProductId && t.Type == "OUT")
                    .SumAsync(t => t.Quantity);

                var currentStock = totalIn - totalOut;
                if (currentStock < dto.Quantity)
                {
                    return BadRequest($"Sufficient stock not available. Current stock: {currentStock}. Requested: {dto.Quantity}.");
                }
            }

            var transaction = new StockTransaction
            {
                ProductId = dto.ProductId,
                Quantity = dto.Quantity,
                Type = dto.Type,
                TransactionDate = DateTime.UtcNow,
                Remarks = dto.Remarks
            };

            _context.StockTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Stock transaction logged successfully.", transactionId = transaction.Id });
        }

        [HttpGet("report")]
        public async Task<IActionResult> GetStockReport()
        {
            var report = await _context.Products
                .Select(p => new StockReportItemDto
                {
                    ProductId = p.Id,
                    ProductCode = p.ProductCode,
                    ProductName = p.ProductName,
                    Unit = p.Unit,
                    Category = p.Category,
                    MRP = p.MRP,
                    ProductImage = p.ProductImage,
                    TotalIn = _context.StockTransactions.Where(t => t.ProductId == p.Id && t.Type == "IN").Sum(t => (int?)t.Quantity) ?? 0,
                    TotalOut = _context.StockTransactions.Where(t => t.ProductId == p.Id && t.Type == "OUT").Sum(t => (int?)t.Quantity) ?? 0,
                    NetStock = (_context.StockTransactions.Where(t => t.ProductId == p.Id && t.Type == "IN").Sum(t => (int?)t.Quantity) ?? 0) -
                               (_context.StockTransactions.Where(t => t.ProductId == p.Id && t.Type == "OUT").Sum(t => (int?)t.Quantity) ?? 0)
                })
                .ToListAsync();

            return Ok(report);
        }

        [HttpGet("transactions")]
        public async Task<IActionResult> GetAllTransactions()
        {
            var transactions = await _context.StockTransactions
                .Include(t => t.Product)
                .OrderByDescending(t => t.TransactionDate)
                .Select(t => new TransactionHistoryDto
                {
                    Id = t.Id,
                    ProductId = t.ProductId,
                    ProductName = t.Product != null ? t.Product.ProductName : "Unknown Product",
                    Quantity = t.Quantity,
                    Type = t.Type,
                    TransactionDate = t.TransactionDate,
                    Remarks = t.Remarks
                })
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpGet("transactions/{productId}")]
        public async Task<IActionResult> GetProductTransactions(int productId)
        {
            var productExists = await _context.Products.AnyAsync(p => p.Id == productId);
            if (!productExists)
            {
                return NotFound("Product not found.");
            }

            var transactions = await _context.StockTransactions
                .Include(t => t.Product)
                .Where(t => t.ProductId == productId)
                .OrderByDescending(t => t.TransactionDate)
                .Select(t => new TransactionHistoryDto
                {
                    Id = t.Id,
                    ProductId = t.ProductId,
                    ProductName = t.Product != null ? t.Product.ProductName : "Unknown Product",
                    Quantity = t.Quantity,
                    Type = t.Type,
                    TransactionDate = t.TransactionDate,
                    Remarks = t.Remarks
                })
                .ToListAsync();

            return Ok(transactions);
        }
    }
}
