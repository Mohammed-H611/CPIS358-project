using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCarTracker.Data;

namespace SmartCarTracker.Controllers
{
    public class HomeController : Controller
    {
        private readonly ApplicationDbContext _context;

        public HomeController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            if (HttpContext.Session.GetString("id") == null)
            {
                SetSession("id", Guid.NewGuid().ToString());
            }

            string email = HttpContext.Session.GetString("username");
            if (email != null)
            {
                SetCookies("userName", email);

                var records = await _context.MaintenanceRecord.Where(r => r.ownerEmail == email).ToListAsync();
                decimal total = 0;
                foreach (var record in records)
                {
                    total = total + record.cost.Value;
                }
                ViewBag.VehicleCount = await _context.Vehicle.Where(v => v.ownerEmail == email).CountAsync();
                ViewBag.RecordCount = records.Count;
                ViewBag.TotalCost = total;
            }
            else
            {
                SetCookies("userName", "guest");
                ViewBag.VehicleCount = 0;
                ViewBag.RecordCount = 0;
                ViewBag.TotalCost = 0;
            }

            SetCookies("browserName", Request.Headers["User-Agent"].ToString());

            ViewBag.LastVisit = Request.Cookies["lastVisit"];
            SetCookies("lastVisit", DateTime.Now.ToString("yyyy-MM-dd HH:mm"));

            return View();
        }

        public IActionResult About()
        {
            return View();
        }

        public IActionResult Error()
        {
            return View();
        }

        private void SetCookies(string cookieName, string cookieValue)
        {
            CookieOptions options = new CookieOptions
            {
                Expires = DateTime.Now.AddDays(15),
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict
            };
            Response.Cookies.Append(cookieName, cookieValue, options);
        }

        private void SetSession(string key, string value)
        {
            HttpContext.Session.SetString(key, value);
        }
    }
}
