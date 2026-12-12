using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCarTracker.Data;
using SmartCarTracker.Models;

namespace SmartCarTracker.Controllers
{
    public class VehiclesController : Controller
    {
        private readonly ApplicationDbContext _context;

        public VehiclesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private string CurrentUser()
        {
            return HttpContext.Session.GetString("username");
        }

        private IActionResult GoToLogin()
        {
            TempData["Message"] = "Please log in first to use the tracker.";
            return RedirectToAction("Login", "Account");
        }

        public async Task<IActionResult> Index()
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            return View(await _context.Vehicle.Where(v => v.ownerEmail == email).OrderBy(v => v.carBrand).ToListAsync());
        }

        public async Task<IActionResult> Details(int? id)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (id == null)
            {
                return NotFound();
            }

            var vehicle = await _context.Vehicle.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (vehicle == null)
            {
                return NotFound();
            }

            string name = vehicle.carBrand + " (" + vehicle.plateNumber + ")";
            ViewBag.Records = await _context.MaintenanceRecord
                .Where(r => r.ownerEmail == email && r.vehicleName == name)
                .OrderBy(r => r.serviceDate).ToListAsync();
            return View(vehicle);
        }

        public IActionResult Create()
        {
            if (CurrentUser() == null)
            {
                return GoToLogin();
            }
            Vehicle vehicle = new Vehicle();
            vehicle.carYear = 2016;
            vehicle.carColor = "#0000ff";
            return View(vehicle);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create([Bind("carBrand,carYear,carColor,plateNumber")] Vehicle vehicle)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }

            await CheckVehicle(vehicle, email, 0);
            if (ModelState.IsValid)
            {
                vehicle.ownerEmail = email;
                _context.Add(vehicle);
                await _context.SaveChangesAsync();
                TempData["Message"] = "Vehicle saved.";
                return RedirectToAction(nameof(Index));
            }
            return View(vehicle);
        }

        public async Task<IActionResult> Edit(int? id)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (id == null)
            {
                return NotFound();
            }

            var vehicle = await _context.Vehicle.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (vehicle == null)
            {
                return NotFound();
            }
            return View(vehicle);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, [Bind("id,carBrand,carYear,carColor,plateNumber")] Vehicle vehicle)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (id != vehicle.id)
            {
                return NotFound();
            }

            var oldVehicle = await _context.Vehicle.AsNoTracking().FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (oldVehicle == null)
            {
                return NotFound();
            }

            await CheckVehicle(vehicle, email, id);
            if (ModelState.IsValid)
            {
                vehicle.ownerEmail = email;
                _context.Update(vehicle);

                string oldName = oldVehicle.carBrand + " (" + oldVehicle.plateNumber + ")";
                string newName = vehicle.carBrand + " (" + vehicle.plateNumber + ")";
                var records = await _context.MaintenanceRecord.Where(r => r.ownerEmail == email && r.vehicleName == oldName).ToListAsync();
                foreach (var record in records)
                {
                    record.vehicleName = newName;
                }

                await _context.SaveChangesAsync();
                TempData["Message"] = "Vehicle updated.";
                return RedirectToAction(nameof(Index));
            }
            return View(vehicle);
        }

        public async Task<IActionResult> Delete(int? id)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (id == null)
            {
                return NotFound();
            }

            var vehicle = await _context.Vehicle.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (vehicle == null)
            {
                return NotFound();
            }
            return View(vehicle);
        }

        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteConfirmed(int id)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }

            var vehicle = await _context.Vehicle.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (vehicle != null)
            {
                _context.Vehicle.Remove(vehicle);
                await _context.SaveChangesAsync();
                TempData["Message"] = "Vehicle deleted. Its maintenance records are kept.";
            }
            return RedirectToAction(nameof(Index));
        }

        private async Task CheckVehicle(Vehicle vehicle, string email, int id)
        {
            int lastYear = DateTime.Now.Year + 1;
            if (vehicle.carYear != null && vehicle.carYear > lastYear)
            {
                ModelState.AddModelError("carYear", "Enter a year from 1990 to " + lastYear + ".");
            }

            if (vehicle.plateNumber != null)
            {
                vehicle.plateNumber = vehicle.plateNumber.Trim().ToUpper();
                foreach (char letter in vehicle.plateNumber)
                {
                    bool isLetter = letter >= 'A' && letter <= 'Z';
                    bool isNumber = letter >= '0' && letter <= '9';
                    if (!isLetter && !isNumber && letter != ' ')
                    {
                        ModelState.AddModelError("plateNumber", "Use English letters and numbers only, for example ABC 1234.");
                        break;
                    }
                }

                bool used = await _context.Vehicle.AnyAsync(v => v.ownerEmail == email && v.plateNumber == vehicle.plateNumber && v.id != id);
                if (used)
                {
                    ModelState.AddModelError("plateNumber", "This plate number is already saved.");
                }
            }

            if (vehicle.carBrand != null)
            {
                vehicle.carBrand = vehicle.carBrand.Trim();
            }
        }
    }
}
