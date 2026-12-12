using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCarTracker.Data;
using SmartCarTracker.Models;

namespace SmartCarTracker.Controllers
{
    public class RecordsController : Controller
    {
        private readonly ApplicationDbContext _context;

        private readonly Dictionary<string, int> serviceKm = new Dictionary<string, int>
        {
            { "Oil Change", 5000 },
            { "Tires", 40000 },
            { "Brakes", 30000 },
            { "Battery", 60000 },
            { "Periodic Inspection", 10000 }
        };

        public RecordsController(ApplicationDbContext context)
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

            var records = await _context.MaintenanceRecord
                .Where(r => r.ownerEmail == email)
                .OrderBy(r => r.serviceDate).ToListAsync();

            ViewBag.VehicleCount = await _context.Vehicle.Where(v => v.ownerEmail == email).CountAsync();
            ViewBag.Reminders = MakeReminders(records);
            return View(records);
        }

        public IActionResult SearchForm()
        {
            if (CurrentUser() == null)
            {
                return GoToLogin();
            }
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ShowSearchFormResult(string SearchRecord)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (string.IsNullOrWhiteSpace(SearchRecord))
            {
                ViewBag.Error = "Please type a word to search for.";
                return View("SearchForm");
            }

            SearchRecord = SearchRecord.Trim();
            var results = await _context.MaintenanceRecord
                .Where(r => r.ownerEmail == email &&
                            (r.serviceType.Contains(SearchRecord) ||
                             r.vehicleName.Contains(SearchRecord) ||
                             r.notes.Contains(SearchRecord)))
                .OrderBy(r => r.serviceDate).ToListAsync();

            ViewBag.SearchText = SearchRecord;
            return View("Index", results);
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

            var record = await _context.MaintenanceRecord.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (record == null)
            {
                return NotFound();
            }
            return View(record);
        }

        public async Task<IActionResult> Create()
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            await LoadVehicleNames(email);
            MaintenanceRecord record = new MaintenanceRecord();
            record.serviceType = "Oil Change";
            record.serviceLocation = "Dealer";
            return View(record);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create([Bind("vehicleName,serviceType,serviceDate,odometer,cost,serviceLocation,notes")] MaintenanceRecord record)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }

            CheckRecord(record);
            if (ModelState.IsValid)
            {
                record.ownerEmail = email;
                _context.Add(record);
                await _context.SaveChangesAsync();
                TempData["Message"] = "Record saved. See the Expense Summary and Service Reminders below.";
                return RedirectToAction(nameof(Index));
            }
            await LoadVehicleNames(email);
            return View(record);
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

            var record = await _context.MaintenanceRecord.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (record == null)
            {
                return NotFound();
            }
            await LoadVehicleNames(email);
            return View(record);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, [Bind("id,vehicleName,serviceType,serviceDate,odometer,cost,serviceLocation,notes")] MaintenanceRecord record)
        {
            string email = CurrentUser();
            if (email == null)
            {
                return GoToLogin();
            }
            if (id != record.id)
            {
                return NotFound();
            }

            bool isMine = await _context.MaintenanceRecord.AnyAsync(m => m.id == id && m.ownerEmail == email);
            if (!isMine)
            {
                return NotFound();
            }

            CheckRecord(record);
            if (ModelState.IsValid)
            {
                record.ownerEmail = email;
                _context.Update(record);
                await _context.SaveChangesAsync();
                TempData["Message"] = "Record updated.";
                return RedirectToAction(nameof(Index));
            }
            await LoadVehicleNames(email);
            return View(record);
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

            var record = await _context.MaintenanceRecord.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (record == null)
            {
                return NotFound();
            }
            return View(record);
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

            var record = await _context.MaintenanceRecord.FirstOrDefaultAsync(m => m.id == id && m.ownerEmail == email);
            if (record != null)
            {
                _context.MaintenanceRecord.Remove(record);
                await _context.SaveChangesAsync();
                TempData["Message"] = "Record deleted.";
            }
            return RedirectToAction(nameof(Index));
        }

        private async Task LoadVehicleNames(string email)
        {
            var vehicles = await _context.Vehicle.Where(v => v.ownerEmail == email).OrderBy(v => v.carBrand).ToListAsync();
            List<string> names = new List<string>();
            foreach (var vehicle in vehicles)
            {
                names.Add(vehicle.carBrand + " (" + vehicle.plateNumber + ")");
            }
            ViewBag.VehicleNames = names;
        }

        private void CheckRecord(MaintenanceRecord record)
        {
            if (record.serviceDate != null && record.serviceDate > DateTime.Today)
            {
                ModelState.AddModelError("serviceDate", "The service date cannot be in the future.");
            }
        }

        private List<ServiceReminder> MakeReminders(List<MaintenanceRecord> records)
        {
            List<ServiceReminder> reminders = new List<ServiceReminder>();

            for (int i = 0; i < records.Count; i++)
            {
                if (!serviceKm.ContainsKey(records[i].serviceType))
                {
                    continue;
                }

                bool isLatest = true;
                int currentKm = records[i].odometer.Value;
                for (int j = 0; j < records.Count; j++)
                {
                    if (records[j].vehicleName == records[i].vehicleName)
                    {
                        if (records[j].odometer > currentKm)
                        {
                            currentKm = records[j].odometer.Value;
                        }
                        if (j != i && records[j].serviceType == records[i].serviceType && records[j].odometer > records[i].odometer)
                        {
                            isLatest = false;
                        }
                    }
                }
                if (!isLatest)
                {
                    continue;
                }

                ServiceReminder reminder = new ServiceReminder();
                reminder.serviceType = records[i].serviceType;
                reminder.vehicleName = records[i].vehicleName;
                reminder.lastKm = records[i].odometer.Value;
                reminder.dueKm = records[i].odometer.Value + serviceKm[records[i].serviceType];

                int left = reminder.dueKm - currentKm;
                if (left <= 0)
                {
                    reminder.status = "Overdue";
                    reminder.color = "#a31515";
                }
                else if (left <= 1000)
                {
                    reminder.status = "Due soon";
                    reminder.color = "#b26a00";
                }
                else
                {
                    reminder.status = "On time";
                    reminder.color = "#1e6b34";
                }
                reminders.Add(reminder);
            }
            return reminders;
        }
    }
}
