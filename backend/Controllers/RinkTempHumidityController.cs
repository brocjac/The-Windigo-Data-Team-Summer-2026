using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class RinkTempHumidityController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public RinkTempHumidityController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.RinkTempHumidities.AsNoTracking().ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(RinkTempHumidity reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        reading.WorkerId = workerId;

        _context.RinkTempHumidities.Add(reading);
        await _context.SaveChangesAsync();
        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateRinkTempHumidity(
        int id,
        RinkTempHumidity updatedReading)
    {
        var existingReading = await _context.RinkTempHumidities
            .FindAsync(id);

        if (existingReading == null)
        {
            return NotFound();
        }

        existingReading.RinkTempHumidityDate =
            updatedReading.RinkTempHumidityDate;

        existingReading.Temperature =
            updatedReading.Temperature;

        existingReading.Humidity =
            updatedReading.Humidity;

        await _context.SaveChangesAsync();

        return NoContent();
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetRinkTempHumidityById(int id)
    {
        var reading = await _context.RinkTempHumidities
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound();
        }

        return Ok(reading);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRinkTempHumidity(int id)
    {
        var reading = await _context.RinkTempHumidities
            .FindAsync(id);

        if (reading == null)
        {
            return NotFound();
        }

        _context.RinkTempHumidities.Remove(reading);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}