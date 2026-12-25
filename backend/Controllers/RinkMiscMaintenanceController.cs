using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class RinkMiscMaintenanceController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public RinkMiscMaintenanceController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.RinkMiscMaintenances
            .AsNoTracking()
            .OrderByDescending(r => r.RinkMiscMaintenanceDate)
            .ThenByDescending(r => r.RinkMiscMaintenanceId)
            .ToListAsync();

        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(RinkMiscMaintenance reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var validationError = ValidateReading(reading);

        if (validationError != null)
        {
            return BadRequest(validationError);
        }

        reading.WorkerId = workerId;

        _context.RinkMiscMaintenances.Add(reading);
        await _context.SaveChangesAsync();
        return Ok(reading);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var reading = await _context.RinkMiscMaintenances
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.RinkMiscMaintenanceId == id);

        if (reading == null)
        {
            return NotFound("Rink maintenance record not found.");
        }

        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, RinkMiscMaintenance reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.RinkMiscMaintenances
            .FindAsync(id);

        if (existing == null)
        {
            return NotFound("Rink maintenance record not found.");
        }

        var validationError = ValidateReading(reading);

        if (validationError != null)
        {
            return BadRequest(validationError);
        }

        existing.RinkMiscMaintenanceDate = reading.RinkMiscMaintenanceDate;
        existing.Task = reading.Task;
        existing.Notes = reading.Notes;
        existing.WorkerId = workerId;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var reading = await _context.RinkMiscMaintenances
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound("Rink maintenance record not found.");
        }

        _context.RinkMiscMaintenances.Remove(reading);

        await _context.SaveChangesAsync();

        return NoContent();
    }
    private static string? ValidateReading(RinkMiscMaintenance reading)
    {
        if (string.IsNullOrWhiteSpace(reading.Task))
        {
            return "Task is required.";
        }

        if (reading.RinkMiscMaintenanceDate == default)
        {
            return "Date is required.";
        }

        reading.Task = reading.Task.Trim();

        reading.Notes = string.IsNullOrWhiteSpace(reading.Notes)
            ? null
            : reading.Notes.Trim();

        return null;
    }
}