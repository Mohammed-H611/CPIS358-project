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

        // The email of the logged-in user, read from the session. It is null for a guest.
        private string CurrentUser()
        {
            return HttpContext.Session.GetString("username");
        }

        private IActionResult GoToLogin()
        {
            TempData["Message"] = "Please log in first to use the tracker.";
            return RedirectToAction("Login", "Account");
        }

        // GET: Vehicles
        public async Task<IActionResult> Index()
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            return View(await _context.Vehicle.Where(v => v.ownerEmail == email).OrderBy(v => v.carBrand).ToListAsync());
        }

        // GET: Vehicles/Details/5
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

            // the records of this vehicle, shown under its details
            string name = vehicle.carBrand + " (" + vehicle.plateNumber + ")";
            ViewBag.Records = await _context.MaintenanceRecord
                .Where(r => r.ownerEmail == email && r.vehicleName == name)
                .OrderBy(r => r.serviceDate).ToListAsync();
            return View(vehicle);
        }

        // GET: Vehicles/Create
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

        // POST: Vehicles/Create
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

        // GET: Vehicles/Edit/5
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

        // POST: Vehicles/Edit/5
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

            // the user can only change his own vehicles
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

                // the records keep the vehicle name as text, so update them to the new name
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

        // GET: Vehicles/Delete/5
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

        // POST: Vehicles/Delete/5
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

        // Server checks that the model cannot do alone: the year and a plate that is already saved.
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
