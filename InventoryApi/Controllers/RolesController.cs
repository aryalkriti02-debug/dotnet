using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InventoryApi.Data;
using InventoryApi.Models;

namespace InventoryApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RolesController : ControllerBase
    {
        private readonly InventoryDbContext _context;

        public RolesController(InventoryDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await _context.Roles.ToListAsync();
            return Ok(roles);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateRole([FromBody] Role role)
        {
            if (string.IsNullOrEmpty(role.Name))
            {
                return BadRequest("Role name is required.");
            }

            if (await _context.Roles.AnyAsync(r => r.Name == role.Name))
            {
                return BadRequest("Role already exists.");
            }

            _context.Roles.Add(role);
            await _context.SaveChangesAsync();

            return Ok(role);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            // Do not delete default roles: Admin (1), Manager (2), User (3) to prevent locking
            if (id <= 3)
            {
                return BadRequest("Cannot delete default system roles.");
            }

            var role = await _context.Roles.FindAsync(id);
            if (role == null)
            {
                return NotFound("Role not found.");
            }

            // Check if any users have this role
            var hasUsers = await _context.Users.AnyAsync(u => u.RoleId == id);
            if (hasUsers)
            {
                return BadRequest("Cannot delete role while users are assigned to it.");
            }

            _context.Roles.Remove(role);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Role deleted successfully." });
        }
    }
}
