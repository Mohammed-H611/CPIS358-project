using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCarTracker.Data;
using SmartCarTracker.Models;

namespace SmartCarTracker.Controllers
{
    public class AccountController : Controller
    {
        private readonly ApplicationDbContext _context;

        // Turns a password into a hash, so the real password is never saved in the database.
        private readonly PasswordHasher<UserAccount> _hasher = new PasswordHasher<UserAccount>();

        public AccountController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: Account  (User Account page: shows the cookies and the session values)
        public IActionResult Index()
        {
            ViewBag.sessionId = HttpContext.Session.GetString("id");
            ViewBag.sessionUserName = HttpContext.Session.GetString("username");
            ViewBag.sessionFullName = HttpContext.Session.GetString("fullName");
            return View();
        }

        // GET: Account/SignUp
        public IActionResult SignUp()
        {
            if (HttpContext.Session.GetString("username") != null)
            {
                return RedirectToAction("Index", "Records");
            }
            return View();
        }

        // POST: Account/SignUp
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SignUp(string full_name, string email, string password, string confirm_password)
        {
            // keep what the user typed, so the form is filled again if there is an error
            ViewBag.FullName = full_name;
            ViewBag.Email = email;

            if (string.IsNullOrWhiteSpace(full_name) || full_name.Trim().Length < 3)
            {
                ModelState.AddModelError("full_name", "The name must have at least 3 letters.");
            }
            else if (HasDigit(full_name))
            {
                ModelState.AddModelError("full_name", "The name cannot have numbers.");
            }

            if (!IsEmail(email))
            {
                ModelState.AddModelError("email", "Please enter a correct email, for example name@mail.com.");
            }
            else
            {
                email = email.Trim().ToLower();
                if (await _context.UserAccount.AnyAsync(u => u.email == email))
                {
                    ModelState.AddModelError("email", "This email already has an account.");
                }
            }

            if (password == null || password.Length < 8)
            {
                ModelState.AddModelError("password", "The password must have at least 8 characters.");
            }
            else if (!HasDigit(password))
            {
                ModelState.AddModelError("password", "The password must have at least one number.");
            }

            if (confirm_password != password)
            {
                ModelState.AddModelError("confirm_password", "The two passwords do not match.");
            }

            if (!ModelState.IsValid)
            {
                ViewBag.Error = "Please fix the fields marked in red.";
                return View();
            }

            // Insert the new user into the database
            UserAccount user = new UserAccount();
            user.fullName = full_name.Trim();
            user.email = email;
            user.password = _hasher.HashPassword(user, password);
            _context.Add(user);
            await _context.SaveChangesAsync();

            // log the new user in
            StartUserSession(user);
            TempData["Message"] = "Account created successfully! Welcome, " + user.fullName + ".";
            return RedirectToAction("Index", "Records");
        }

        // GET: Account/Login
        public IActionResult Login()
        {
            if (HttpContext.Session.GetString("username") != null)
            {
                return RedirectToAction("Index", "Records");
            }

            // the "Remember my email" cookie fills the email box for the user
            ViewBag.Email = Request.Cookies["rememberEmail"];
            ViewBag.Remember = ViewBag.Email != null;
            return View();
        }

        // POST: Account/Login
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(string email, string password, string remember)
        {
            ViewBag.Email = email;
            ViewBag.Remember = remember == "yes";

            if (!IsEmail(email) || string.IsNullOrEmpty(password))
            {
                ViewBag.Error = "Please enter your email and password.";
                ViewBag.LoginFailed = true;
                return View();
            }

            email = email.Trim().ToLower();
            var user = await _context.UserAccount.FirstOrDefaultAsync(u => u.email == email);
            if (user == null || _hasher.VerifyHashedPassword(user, user.password, password) == PasswordVerificationResult.Failed)
            {
                ViewBag.Error = "Wrong email or password.";
                ViewBag.LoginFailed = true;
                return View();
            }

            if (remember == "yes")
            {
                SetCookies("rememberEmail", user.email);
            }
            else
            {
                Response.Cookies.Delete("rememberEmail");
            }

            StartUserSession(user);
            TempData["Message"] = "Logged in successfully! Welcome back, " + user.fullName + ".";
            return RedirectToAction("Index", "Records");
        }

        // GET: Account/Logout
        public IActionResult Logout()
        {
            // remove all the session values of this user
            HttpContext.Session.Clear();
            SetCookies("userName", "guest");
            TempData["Message"] = "You have logged out.";
            return RedirectToAction("Index", "Home");
        }

        private void StartUserSession(UserAccount user)
        {
            HttpContext.Session.SetString("username", user.email);
            HttpContext.Session.SetString("fullName", user.fullName);
            if (HttpContext.Session.GetString("id") == null)
            {
                HttpContext.Session.SetString("id", Guid.NewGuid().ToString());
            }
            SetCookies("userName", user.email);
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

        private bool HasDigit(string text)
        {
            foreach (char letter in text)
            {
                if (letter >= '0' && letter <= '9')
                {
                    return true;
                }
            }
            return false;
        }

        // The same email check as the JavaScript, done again on the server.
        private bool IsEmail(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return false;
            }
            text = text.Trim().ToLower();
            int at = text.IndexOf('@');
            int dot = text.LastIndexOf('.');
            if (at < 1 || text.IndexOf('@', at + 1) != -1 || dot < at + 2 || dot == text.Length - 1 || text.Contains(' '))
            {
                return false;
            }

            string[] allowedDomains = { ".com", ".sa", ".org", ".net" };
            foreach (string domain in allowedDomains)
            {
                if (text.EndsWith(domain))
                {
                    return true;
                }
            }
            return false;
        }
    }
}
