using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using Microsoft.AspNetCore.Authorization;

namespace backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class RinkDesHvacFilterController : ControllerBase
{
    private readonly ThePondsBuildingDbContext _context;

    public RinkDesHvacFilterController(ThePondsBuildingDbContext context)
    {
        _context = context;
    }
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _context.RinkDesHvacFilters
            .AsNoTracking()
            .OrderByDescending(x => x.RinkHvacFilterId)
            .ToListAsync();
        return Ok(data);
    }
    [HttpPost]
    public async Task<IActionResult> Create(RinkHvacRequest request)
    {
        var workerIdClaim = User.FindFirst("WorkerId")?.Value;

        if (!int.TryParse(workerIdClaim, out int workerId))
        {
            return Unauthorized();
        }

        if (request.Inventory18x24Amount < 0 ||
            request.Inventory20x20Amount < 0 ||
            request.Inventory24x24Amount < 0)
        {
            return BadRequest(
                "Inventory amounts cannot be negative."
            );
        }

        // Get the most recent HVAC record
        var previousRecord = await _context.RinkDesHvacFilters
            .AsNoTracking()
            .OrderByDescending(x => x.RinkHvacFilterId)
            .FirstOrDefaultAsync();

        // Start with the most recent inventory
        int Inventory18x24 = previousRecord?._18x24Inventory ?? 0;

        int Inventory20x20 = previousRecord?._20x20Inventory ?? 0;

        int Inventory24x24 = previousRecord?._24x24Inventory ?? 0;


        // Apply inventory additions / overrides first
        Inventory18x24 = ApplyInventoryAdjustment(
            Inventory18x24,
            request.Inventory18x24Mode,
            request.Inventory18x24Amount
        );

        Inventory20x20 = ApplyInventoryAdjustment(
            Inventory20x20,
            request.Inventory20x20Mode,
            request.Inventory20x20Amount
        );

        Inventory24x24 = ApplyInventoryAdjustment(
            Inventory24x24,
            request.Inventory24x24Mode,
            request.Inventory24x24Amount
        );


        // -----------------------------
        // 24x24
        // -----------------------------

        // Filter was changed, so one was used
        if (WasFilterChanged(request.Changed24x24))
        {
            if (Inventory24x24 <= 0)
            {
                return BadRequest(
                    "No 24x24 filters are available in inventory."
                );
            }

            Inventory24x24--;
        }

        // -----------------------------
        // 20x20
        // -----------------------------

        // Filter was changed, so one was used
        if (WasFilterChanged(request.Changed20x20))
        {
            if (Inventory20x20 <= 0)
            {
                return BadRequest(
                    "No 20x20 filters are available in inventory."
                );
            }

            Inventory20x20--;
        }

        // -----------------------------
        // 18x24
        // -----------------------------

        // Filter was changed, so one was used
        if (WasFilterChanged(request.Changed18x24))
        {
            if (Inventory18x24 <= 0)
            {
                return BadRequest(
                    "No 18x24 filters are available in inventory."
                );
            }

            Inventory18x24--;
        }

        // Create a NEW history record
        var newRecord = new RinkDesHvacFilter
        {
            RinkChangeDate = request.RinkChangeDate,

            WorkerId = workerId,

            _24x24Changed = NormalizeStatus(request.Changed24x24),
            _20x20Changed = NormalizeStatus(request.Changed20x20),
            _18x24Changed = NormalizeStatus(request.Changed18x24),

            _18x24Inventory = Inventory18x24,
            _20x20Inventory = Inventory20x20,
            _24x24Inventory = Inventory24x24,

            Notes = request.Notes
        };

        _context.RinkDesHvacFilters.Add(newRecord);
        await _context.SaveChangesAsync();
        return Ok(newRecord);
    }

    private static bool WasFilterChanged(string? value)
    {
        return
            string.Equals(
                value,
                "Yes",
                StringComparison.OrdinalIgnoreCase
            )
            ||
            string.Equals(
                value,
                "Fixed + Changed",
                StringComparison.OrdinalIgnoreCase
            );
    }

    private static string NormalizeStatus(string? value)
    {
        if (string.Equals(
            value,
            "Yes",
            StringComparison.OrdinalIgnoreCase))
        {
            return "Yes";
        }
        if (string.Equals(
            value,
            "Down",
            StringComparison.OrdinalIgnoreCase))
        {
            return "Down";
        }
        if (string.Equals(
            value,
            "Fixed",
            StringComparison.OrdinalIgnoreCase))
        {
            return "Fixed";
        }
        if (string.Equals(
            value,
            "Fixed + Changed",
            StringComparison.OrdinalIgnoreCase))
        {
            return "Fixed + Changed";
        }

        return "No";
    }

    private static int ApplyInventoryAdjustment(int CurrentInventory, string? mode, int amount)
    {
        if (amount < 0)
        {
            throw new ArgumentException(
                "Inventory amount cannot be negative."
            );
        }

        // Add newly delivered filters
        if (string.Equals(mode, "add", StringComparison.OrdinalIgnoreCase))
        {
            return CurrentInventory + amount;
        }
        if (string.Equals(mode, "set", StringComparison.OrdinalIgnoreCase))
        {
            return amount;
        }

        // "none" means inventory stays unchanged
        return CurrentInventory;
    }

    private static int UpdateInventory(
    int currentInventory,
    string? previousStatus,
    string? newStatus,
    string? mode,
    int amount)
    {
        // Restore the previously consumed filter
        if (WasFilterChanged(previousStatus))
        {
            currentInventory++;
        }

        // Apply any new inventory adjustments
        currentInventory = ApplyInventoryAdjustment(
            currentInventory,
            mode,
            amount
        );

        // Deduct a filter based on the updated status
        if (WasFilterChanged(newStatus))
        {
            currentInventory--;
        }

        return currentInventory;
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        Console.WriteLine($"Requested Rink HVAC ID: {id}");

        var record = await _context.RinkDesHvacFilters
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.RinkHvacFilterId == id);

        if (record == null)
        {
            Console.WriteLine($"Record {id} was not found.");

            return NotFound("HVAC filter record not found.");
        }

        Console.WriteLine($"Found record: {record.RinkHvacFilterId}");

        return Ok(record);
    }
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
    int id, RinkHvacRequest request)
    {
        var record = await _context.RinkDesHvacFilters
            .FindAsync(id);

        if (record == null)
        {
            return NotFound("HVAC filter record not found.");
        }

        var latestId = await _context.RinkDesHvacFilters
            .MaxAsync(x => x.RinkHvacFilterId);

        bool inventoryChanged =
            request.Inventory18x24Mode != "none" ||
            request.Inventory20x20Mode != "none" ||
            request.Inventory24x24Mode != "none" ||
            WasFilterChanged(record._18x24Changed) !=
                WasFilterChanged(request.Changed18x24) ||
            WasFilterChanged(record._20x20Changed) !=
                WasFilterChanged(request.Changed20x20) ||
            WasFilterChanged(record._24x24Changed) !=
                WasFilterChanged(request.Changed24x24);

        if (inventoryChanged && id != latestId)
        {
            return BadRequest(
                "Inventory can only be modified on the latest record."
            );
        }

        if (request.Inventory18x24Amount < 0 ||
            request.Inventory20x20Amount < 0 ||
            request.Inventory24x24Amount < 0)
        {
            return BadRequest("Inventory amounts cannot be negative.");
        }

        int inventory18x24 = UpdateInventory(
            record._18x24Inventory ?? 0,
            record._18x24Changed,
            request.Changed18x24,
            request.Inventory18x24Mode,
            request.Inventory18x24Amount
        );

        int inventory20x20 = UpdateInventory(
            record._20x20Inventory ?? 0,
            record._20x20Changed,
            request.Changed20x20,
            request.Inventory20x20Mode,
            request.Inventory20x20Amount
        );

        int inventory24x24 = UpdateInventory(
            record._24x24Inventory ?? 0,
            record._24x24Changed,
            request.Changed24x24,
            request.Inventory24x24Mode,
            request.Inventory24x24Amount
        );

        if (inventory18x24 < 0 ||
            inventory20x20 < 0 ||
            inventory24x24 < 0)
        {
            return BadRequest("Insufficient filter inventory.");
        }

        record.RinkChangeDate = request.RinkChangeDate;

        record._18x24Changed = NormalizeStatus(request.Changed18x24);
        record._20x20Changed = NormalizeStatus(request.Changed20x20);
        record._24x24Changed = NormalizeStatus(request.Changed24x24);

        record._18x24Inventory = inventory18x24;
        record._20x20Inventory = inventory20x20;
        record._24x24Inventory = inventory24x24;

        record.Notes = request.Notes;

        await _context.SaveChangesAsync();

        return Ok(record);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var record = await _context.RinkDesHvacFilters
            .FindAsync(id);

        if (record == null)
        {
            return NotFound("HVAC filter record not found.");
        }

        var latestId = await _context.RinkDesHvacFilters
            .MaxAsync(x => x.RinkHvacFilterId);

        if (id != latestId)
        {
            return BadRequest(
                "Only the latest HVAC filter record can be deleted."
            );
        }

        _context.RinkDesHvacFilters.Remove(record);

        await _context.SaveChangesAsync();

        return NoContent();
    }

}