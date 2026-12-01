using Microsoft.AspNetCore.Mvc;
using ProjectBE.Data;
using ProjectBE.Models;
using Microsoft.EntityFrameworkCore;

namespace ProjectBE.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ProductsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<List<Product>>> GetAll()
        {
            return await _db.Products.ToListAsync();
        }
    }
}
