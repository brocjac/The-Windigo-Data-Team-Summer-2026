using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ElectricityStatsController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public ElectricityStatsController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.ElectricityStats.AsNoTracking().ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(ElectricityStat reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        reading.WorkerId = workerId;

        _context.ElectricityStats.Add(reading);
        await _context.SaveChangesAsync();

        return Ok(reading);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var reading = await _context.ElectricityStats
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.ElectricityStatsId == id);

        if (reading == null)
        {
            return NotFound("Electricity reading not found.");
        }

        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
    int id, ElectricityStat reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.ElectricityStats
            .FirstOrDefaultAsync(r => r.ElectricityStatsId == id);

        if (existing == null)
        {
            return NotFound("Electricity reading not found.");
        }

        existing.ElectricityBillingDate = reading.ElectricityBillingDate;
        existing.ElectricityReadDate = reading.ElectricityReadDate;
        existing.ElectricityBillingDays = reading.ElectricityBillingDays;

        existing.OnPeakEnergyCharges = reading.OnPeakEnergyCharges;
        existing.OffPeakEnergyCharges = reading.OffPeakEnergyCharges;

        existing.SystemDemandCharges = reading.SystemDemandCharges;
        existing.CustomerDemandCharges = reading.CustomerDemandCharges;

        existing.CustomerCharge = reading.CustomerCharge;
        existing.OtherCharges = reading.OtherCharges;
        existing.TaxCost = reading.TaxCost;
        existing.SummaryOfOtherCharges = reading.SummaryOfOtherCharges;

        existing.PreviousBalanceAndAdjustmentsElectric =
            reading.PreviousBalanceAndAdjustmentsElectric;

        existing.OnPeakEnergyUsageKWh = reading.OnPeakEnergyUsageKWh;
        existing.OffPeakEnergyUsageKWh = reading.OffPeakEnergyUsageKWh;

        existing.SystemDemandKW = reading.SystemDemandKW;
        existing.CustomerDemandKW = reading.CustomerDemandKW;

        existing.ElectricityHeatingDegreeDays =
            reading.ElectricityHeatingDegreeDays;

        existing.ElectricityCoolingDegreeDays =
            reading.ElectricityCoolingDegreeDays;

        existing.WorkerId = workerId;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var existing = await _context.ElectricityStats
            .FirstOrDefaultAsync(r => r.ElectricityStatsId == id);

        if (existing == null)
        {
            return NotFound("Electricity reading not found.");
        }

        _context.ElectricityStats.Remove(existing);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}