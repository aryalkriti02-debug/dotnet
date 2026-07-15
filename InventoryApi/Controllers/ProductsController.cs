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
    public class ProductsController : ControllerBase
    {
        private readonly InventoryDbContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductsController(InventoryDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetProducts()
        {
            var products = await _context.Products.ToListAsync();
            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound("Product not found.");
            }
            return Ok(product);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> CreateProduct([FromForm] ProductFormDto dto)
        {
            if (string.IsNullOrEmpty(dto.ProductName))
            {
                return BadRequest("Product name is required.");
            }

            // Auto-generate ProductCode: Find the maximum suffix number of existing PRD-XXXX codes
            var lastProduct = await _context.Products
                .OrderByDescending(p => p.Id)
                .FirstOrDefaultAsync();

            int lastNumber = 0;
            if (lastProduct != null && lastProduct.ProductCode.StartsWith("PRD-"))
            {
                int.TryParse(lastProduct.ProductCode.Substring(4), out lastNumber);
            }
            string productCode = $"PRD-{(lastNumber + 1):D4}";

            string imagePath = string.Empty;
            if (dto.ProductImage != null && dto.ProductImage.Length > 0)
            {
                imagePath = await SaveImageAsync(dto.ProductImage);
            }

            var product = new Product
            {
                ProductCode = productCode,
                ProductName = dto.ProductName,
                Unit = dto.Unit,
                Category = dto.Category,
                MRP = dto.MRP,
                ProductImage = imagePath
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> UpdateProduct(int id, [FromForm] ProductFormDto dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound("Product not found.");
            }

            if (string.IsNullOrEmpty(dto.ProductName))
            {
                return BadRequest("Product name is required.");
            }

            product.ProductName = dto.ProductName;
            product.Unit = dto.Unit;
            product.Category = dto.Category;
            product.MRP = dto.MRP;

            if (dto.ProductImage != null && dto.ProductImage.Length > 0)
            {
                // Delete old image if it exists
                if (!string.IsNullOrEmpty(product.ProductImage))
                {
                    var oldFilePath = Path.Combine(_env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), product.ProductImage.TrimStart('/'));
                    if (System.IO.File.Exists(oldFilePath))
                    {
                        try
                        {
                            System.IO.File.Delete(oldFilePath);
                        }
                        catch
                        {
                            // Ignore image deletion failure
                        }
                    }
                }
                product.ProductImage = await SaveImageAsync(dto.ProductImage);
            }

            await _context.SaveChangesAsync();
            return Ok(product);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound("Product not found.");
            }

            // Check if product is referenced in transactions
            var hasTransactions = await _context.StockTransactions.AnyAsync(t => t.ProductId == id);
            if (hasTransactions)
            {
                return BadRequest("Cannot delete product with existing stock history.");
            }

            // Delete image file
            if (!string.IsNullOrEmpty(product.ProductImage))
            {
                var filePath = Path.Combine(_env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), product.ProductImage.TrimStart('/'));
                if (System.IO.File.Exists(filePath))
                {
                    try
                    {
                        System.IO.File.Delete(filePath);
                    }
                    catch
                    {
                        // Ignore image deletion failure
                    }
                }
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Product deleted successfully." });
        }

        private async Task<string> SaveImageAsync(IFormFile imageFile)
        {
            var wwwroot = _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            var uploadPath = Path.Combine(wwwroot, "uploads");
            if (!Directory.Exists(uploadPath))
            {
                Directory.CreateDirectory(uploadPath);
            }

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
            var filePath = Path.Combine(uploadPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await imageFile.CopyToAsync(stream);
            }

            return "/uploads/" + fileName;
        }
    }
}
