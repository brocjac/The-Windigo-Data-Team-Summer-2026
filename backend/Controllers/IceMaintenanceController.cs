using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class IceMaintenanceController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public IceMaintenanceController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.IceMaintenances
            .AsNoTracking()
            .OrderByDescending(r => r.IceMaintenanceDate)
            .ThenByDescending(r => r.IceMaintenanceId)
            .ToListAsync();

        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(IceMaintenance reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        reading.WorkerId = workerId;

        _context.IceMaintenances.Add(reading);
        await _context.SaveChangesAsync();
        return Ok(reading);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var reading = await _context.IceMaintenances
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.IceMaintenanceId == id);

        if (reading == null)
        {
            return NotFound("Ice maintenance record not found.");
        }

        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, IceMaintenance reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.IceMaintenances
            .FindAsync(id);

        if (existing == null)
        {
            return NotFound("Ice maintenance record not found.");
        }

        existing.IceMaintenanceDate = reading.IceMaintenanceDate;
        existing.Edged = reading.Edged;
        existing.Chipped = reading.Chipped;
        existing.CrossCut = reading.CrossCut;
        existing.HandFlood = reading.HandFlood;
        existing.Notes = reading.Notes;
        existing.WorkerId = workerId;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var reading = await _context.IceMaintenances
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound("Ice maintenance record not found.");
        }

        _context.IceMaintenances.Remove(reading);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}