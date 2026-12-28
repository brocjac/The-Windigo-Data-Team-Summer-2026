using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ZamScheduleController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public ZamScheduleController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.ZamSchedules
            .AsNoTracking()
            .OrderByDescending(x => x.ZamScheduleDate)
            .Select(x => new
            {
                x.ZamScheduleId,
                x.ZamScheduleDate,
                x.ZamboniId,
                ZamboniName = x.Zamboni != null ? x.Zamboni.Zamboni1 : "Unknown Zamboni",
                x.Notes,
                x.WorkerId
            })
            .ToListAsync();

        return Ok(data);
    }

    [HttpPost]
    public async Task<IActionResult> Create(ZamScheduleRequest request)
    {

        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var schedule = new ZamSchedule
        {
            ZamScheduleDate = request.ZamScheduleDate,
            Notes = request.Notes,
            ZamboniId = request.ZamboniId,
            WorkerId = workerId
        };

        _context.ZamSchedules.Add(schedule);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            schedule.ZamScheduleId,
            schedule.ZamScheduleDate,
            schedule.Notes,
            schedule.ZamboniId,
            schedule.WorkerId
        });
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var schedule = await _context.ZamSchedules
            .AsNoTracking()
            .Where(x => x.ZamScheduleId == id)
            .Select(x => new
            {
                x.ZamScheduleId,
                x.ZamScheduleDate,
                x.ZamboniId,
                ZamboniName = x.Zamboni != null ? x.Zamboni.Zamboni1 : "Unknown Zamboni",
                x.Notes,
                x.WorkerId
            })
            .FirstOrDefaultAsync();

        if (schedule == null)
        {
            return NotFound("Zamboni schedule not found.");
        }

        return Ok(schedule);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
    int id, ZamScheduleRequest request)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.ZamSchedules
            .FirstOrDefaultAsync(x => x.ZamScheduleId == id);

        if (existing == null)
        {
            return NotFound("Zamboni schedule not found.");
        }

        existing.ZamScheduleDate = request.ZamScheduleDate;
        existing.Notes = request.Notes;
        existing.ZamboniId = request.ZamboniId;
        existing.WorkerId = workerId;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var existing = await _context.ZamSchedules
            .FirstOrDefaultAsync(x => x.ZamScheduleId == id);

        if (existing == null)
        {
            return NotFound("Zamboni schedule not found.");
        }

        _context.ZamSchedules.Remove(existing);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}