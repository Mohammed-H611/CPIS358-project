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
            // create a session id the first time the visitor opens the website
            if (HttpContext.Session.GetString("id") == null)
            {
                SetSession("id", Guid.NewGuid().ToString());
            }

            // Check if the user is logged in (the email is saved in the session at login)
            string email = HttpContext.Session.GetString("username");
            if (email != null)
            {
                SetCookies("userName", email);

                // numbers for "Your Tracker at a Glance"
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
                // User is not logged in, set a cookie with "guest"
                SetCookies("userName", "guest");
                ViewBag.VehicleCount = 0;
                ViewBag.RecordCount = 0;
                ViewBag.TotalCost = 0;
            }

            // Get the browser type
            SetCookies("browserName", Request.Headers["User-Agent"].ToString());

            // Read the date of the last visit, then save the date of this visit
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
                Expires = DateTime.Now.AddDays(15),  // Cookie expires in 15 days
                HttpOnly = true,                     // Prevent JavaScript access to the cookies
                Secure = true,                       // Use Secure flag
                SameSite = SameSiteMode.Strict       // Prevent CSRF attacks
            };
            Response.Cookies.Append(cookieName, cookieValue, options);
        }

        private void SetSession(string key, string value)
        {
            // Set session value
            HttpContext.Session.SetString(key, value);
        }
    }
}
