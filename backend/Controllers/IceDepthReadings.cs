using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class IceDepthReadings : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public IceDepthReadings(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.IceDepthReadings.AsNoTracking().ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(List<IceDepthReading> readings)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        if (readings.Count != 16 ||
            !readings.Select(r => (int)r.ZoneId)
                .OrderBy(id => id)
                .SequenceEqual(Enumerable.Range(1, 16)))
        {
            return BadRequest("One reading for each of the 16 zones is required.");
        }

        foreach (var reading in readings)
        {
            reading.WorkerId = workerId;
        }

        _context.IceDepthReadings.AddRange(readings);

        await _context.SaveChangesAsync();

        return Ok(readings);
    }
    [HttpPut("batch/{readingDate}")]
    public async Task<IActionResult> UpdateIceDepthReadings(
        DateOnly readingDate,
        List<IceDepthReading> readings)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        if (readings.Count != 16 ||
            !readings.Select(r => (int)r.ZoneId)
                .OrderBy(id => id)
                .SequenceEqual(Enumerable.Range(1, 16)))
        {
            return BadRequest("One reading for each of the 16 zones is required.");
        }

        var existingReadings = await _context.IceDepthReadings
            .Where(r => r.ReadingDate == readingDate)
            .ToListAsync();

        if (existingReadings.Count == 0)
        {
            return NotFound();
        }

        if (existingReadings.Count != 16 ||
            existingReadings.Select(r => r.ZoneId)
                .Distinct().Count() != 16)
        {
            return Conflict("The existing reading set is incomplete or duplicated.");
        }

        foreach (var reading in readings)
        {
            var existingReading = existingReadings
                .FirstOrDefault(r => r.ZoneId == reading.ZoneId);

            if (existingReading == null)
            {
                return BadRequest("Invalid zone.");
            }

            existingReading.IceDepth = reading.IceDepth;
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateIceDepthReading(
        int id, IceDepthReading reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existingReading = await _context.IceDepthReadings
            .FindAsync(id);

        if (existingReading == null)
        {
            return NotFound();
        }

        existingReading.IceDepth = reading.IceDepth;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetIceDepthReadingsById(int id)
    {
        var reading = await _context.IceDepthReadings
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound();
        }

        return Ok(reading);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteIceDepthReadings(int id)
    {
        var reading = await _context.IceDepthReadings
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound();
        }

        _context.IceDepthReadings.Remove(reading);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}