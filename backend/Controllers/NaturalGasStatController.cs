using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class NaturalGasStatsController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public NaturalGasStatsController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.NaturalGasStats.AsNoTracking().ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(NaturalGasStat reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        reading.WorkerId = workerId;

        _context.NaturalGasStats.Add(reading);
        await _context.SaveChangesAsync();
        return Ok(reading);
    }
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var reading = await _context.NaturalGasStats
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.NaturalGasStatsId == id);

        if (reading == null)
        {
            return NotFound("Natural gas reading not found.");
        }

        return Ok(reading);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
    int id, NaturalGasStat reading)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        var existing = await _context.NaturalGasStats
            .FirstOrDefaultAsync(r => r.NaturalGasStatsId == id);

        if (existing == null)
        {
            return NotFound("Natural gas reading not found.");
        }

        existing.NaturalGasBillingDate = reading.NaturalGasBillingDate;
        existing.NaturalGasReadDate = reading.NaturalGasReadDate;
        existing.NaturalGasBillingDays = reading.NaturalGasBillingDays;

        existing.OtherGasCharges = reading.OtherGasCharges;

        existing.PreviousBalanceAndAdjustmentsGas =
            reading.PreviousBalanceAndAdjustmentsGas;

        existing.BaseGasCost = reading.BaseGasCost;
        existing.PurchaseGasAdjustment = reading.PurchaseGasAdjustment;
        existing.DistributionCharge = reading.DistributionCharge;

        existing.CustomerCharge = reading.CustomerCharge;
        existing.TaxCost = reading.TaxCost;

        existing.NaturalGasUsedTherms = reading.NaturalGasUsedTherms;

        existing.GasHeatingDegreeDays = reading.GasHeatingDegreeDays;
        existing.GasCoolingDegreeDays = reading.GasCoolingDegreeDays;

        existing.WorkerId = workerId;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var existing = await _context.NaturalGasStats
            .FirstOrDefaultAsync(r => r.NaturalGasStatsId == id);

        if (existing == null)
        {
            return NotFound("Natural gas reading not found.");
        }

        _context.NaturalGasStats.Remove(existing);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}