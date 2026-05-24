using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartBooking.WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SlotsController : ControllerBase
{
    private readonly ISlotService _slotService;

    public SlotsController(ISlotService slotService)
    {
        _slotService = slotService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSlots()
    {
        var slots = await _slotService.GetSlotsAsync();
        return Ok(slots);
    }

    [HttpGet("~/api/offers/{offerId}/slots")]
    public async Task<IActionResult> GetSlotsByOfferId(Guid offerId)
    {
        var slots = await _slotService.GetSlotsByOfferIdAsync(offerId);
        return Ok(slots);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateSlot([FromBody] CreateSlotDto dto)
    {
        var slot = await _slotService.CreateSlotAsync(dto);
        return CreatedAtAction(nameof(GetSlots), new { }, slot);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSlot(Guid id, [FromBody] UpdateSlotDto dto)
    {
        try
        {
            var slot = await _slotService.UpdateSlotAsync(id, dto);
            return Ok(slot);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSlot(Guid id)
    {
        var deleted = await _slotService.DeleteSlotAsync(id);
        if (!deleted) return NotFound(new { message = "Slot not found." });
        return NoContent();
    }
}
