using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class GlycolMachineController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public GlycolMachineController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.GlycolMachines.AsNoTracking().ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(GlycolMachine reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        reading.WorkerId = workerId;

        _context.GlycolMachines.Add(reading);
        await _context.SaveChangesAsync();
        return Ok(reading);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var record = await _context.GlycolMachines
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.GlycolMachineId == id);

        if (record == null)
        {
            return NotFound("Glycol machine record not found.");
        }

        return Ok(record);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, GlycolMachine reading)
    {
        var record = await _context.GlycolMachines.FindAsync(id);

        if (record == null)
        {
            return NotFound("Glycol machine record not found.");
        }

        record.GlycolMachineDate = reading.GlycolMachineDate;

        record.BeforePressureReturnPsi = reading.BeforePressureReturnPsi;
        record.BeforePressureOutPsi = reading.BeforePressureOutPsi;
        record.BeforeMeasureLine = reading.BeforeMeasureLine;

        record.AfterPressureReturnPsi = reading.AfterPressureReturnPsi;
        record.AfterPressureOutPsi = reading.AfterPressureOutPsi;
        record.AfterMeasureLine = reading.AfterMeasureLine;

        record.GallonsAdded = reading.GallonsAdded;
        record.Notes = reading.Notes;

        await _context.SaveChangesAsync();

        return Ok(record);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var record = await _context.GlycolMachines.FindAsync(id);

        if (record == null)
        {
            return NotFound("Glycol machine record not found.");
        }

        _context.GlycolMachines.Remove(record);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}