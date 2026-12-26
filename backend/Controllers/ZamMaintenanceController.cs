using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ZamMaintenanceController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public ZamMaintenanceController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.ZamMaintenances
            .AsNoTracking()
            .Include(r => r.Zamboni)
            .Include(r => r.ZamMaintenanceItems)
                .ThenInclude(item => item.MaintenanceChecksAndRepairs)
            .OrderByDescending(r => r.ZamMaintenanceDate)
            .Select(r => new
            {
                r.ZamMaintenanceId,
                r.ZamMaintenanceDate,

                Zamboni = r.Zamboni != null ? r.Zamboni.Zamboni1 : "Unknown",
                r.ZamboniId,

                r.BladeInventory,
                r.BladeWidth,
                r.Notes,
                r.WorkerId,

                MaintenanceChecks = r.ZamMaintenanceItems
                    .Select(item =>
                        item.MaintenanceChecksAndRepairs.ChecksAndRepairs)
                    .ToList(),

                MaintenanceItemIds = r.ZamMaintenanceItems
                    .Select(item =>
                        item.MaintenanceChecksAndRepairsId)
                    .ToList()
            })
            .ToListAsync();

        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(List<ZamMaintenanceRequest> requests)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var saved = new List<object>();

        foreach (var request in requests)
        {

            var maintenance = new ZamMaintenance
            {
                ZamMaintenanceDate = request.ZamMaintenanceDate,
                Notes = request.Notes,
                BladeInventory = request.BladeInventory,
                BladeWidth = request.BladeWidth,
                ZamboniId = request.ZamboniId,
                WorkerId = workerId
            };
            _context.ZamMaintenances.Add(maintenance);
            await _context.SaveChangesAsync();
            foreach (var maintenanceItemId in request.MaintenanceItemIds)
            {
                var item = new ZamMaintenanceItem
                {
                    ZamMaintenanceId = maintenance.ZamMaintenanceId,
                    MaintenanceChecksAndRepairsId = maintenanceItemId
                };
                _context.ZamMaintenanceItems.Add(item);
            }
            await _context.SaveChangesAsync();
            saved.Add(new
            {
                maintenance.ZamMaintenanceId,
                maintenance.ZamMaintenanceDate,
                maintenance.Notes,
                maintenance.BladeInventory,
                maintenance.BladeWidth,
                maintenance.ZamboniId,
                maintenance.WorkerId,
                MaintenanceItemIds = request.MaintenanceItemIds
            });
        }
        return Ok(saved);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var reading = await _context.ZamMaintenances
            .AsNoTracking()
            .Where(r => r.ZamMaintenanceId == id)
            .Select(r => new
            {
                r.ZamMaintenanceId,
                r.ZamMaintenanceDate,
                r.Notes,
                r.BladeInventory,
                r.BladeWidth,
                r.ZamboniId,
                r.WorkerId,

                MaintenanceItemIds = _context.ZamMaintenanceItems
                    .Where(item => item.ZamMaintenanceId == r.ZamMaintenanceId)
                    .Select(item => item.MaintenanceChecksAndRepairsId)
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (reading == null)
        {
            return NotFound("Zamboni maintenance record not found.");
        }

        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
    int id,
    ZamMaintenanceRequest request)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.ZamMaintenances
            .FindAsync(id);

        if (existing == null)
        {
            return NotFound("Zamboni maintenance record not found.");
        }

        if (request.ZamMaintenanceDate == default)
        {
            return BadRequest("Maintenance date is required.");
        }

        if (request.ZamboniId <= 0)
        {
            return BadRequest("Please select a valid Zamboni.");
        }

        if (request.BladeInventory < 0)
        {
            return BadRequest("Blade inventory cannot be negative.");
        }

        if (request.MaintenanceItemIds == null ||
            request.MaintenanceItemIds.Count == 0)
        {
            return BadRequest("Select at least one maintenance item.");
        }

        if (request.MaintenanceItemIds.Distinct().Count()
            != request.MaintenanceItemIds.Count)
        {
            return BadRequest("Duplicate maintenance items are not allowed.");
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            // Update main maintenance record
            existing.ZamMaintenanceDate = request.ZamMaintenanceDate;
            existing.Notes = string.IsNullOrWhiteSpace(request.Notes)
                ? null
                : request.Notes.Trim();

            existing.BladeInventory = request.BladeInventory;
            existing.BladeWidth = request.BladeWidth;
            existing.ZamboniId = request.ZamboniId;
            existing.WorkerId = workerId;

            // Remove previous maintenance associations
            var existingItems = await _context.ZamMaintenanceItems
                .Where(item => item.ZamMaintenanceId == id)
                .ToListAsync();

            _context.ZamMaintenanceItems.RemoveRange(existingItems);

            // Insert updated maintenance associations
            var newItems = request.MaintenanceItemIds
                .Select(itemId => new ZamMaintenanceItem
                {
                    ZamMaintenanceId = id,
                    MaintenanceChecksAndRepairsId = itemId
                })
                .ToList();

            _context.ZamMaintenanceItems.AddRange(newItems);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return Ok(new
            {
                existing.ZamMaintenanceId,
                existing.ZamMaintenanceDate,
                existing.Notes,
                existing.BladeInventory,
                existing.BladeWidth,
                existing.ZamboniId,
                existing.WorkerId,
                MaintenanceItemIds = request.MaintenanceItemIds
            });
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var reading = await _context.ZamMaintenances
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound("Zamboni maintenance record not found.");
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var maintenanceItems = await _context.ZamMaintenanceItems
                .Where(item => item.ZamMaintenanceId == id)
                .ToListAsync();

            _context.ZamMaintenanceItems.RemoveRange(maintenanceItems);

            _context.ZamMaintenances.Remove(reading);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return NoContent();
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}