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
public class OffersController : ControllerBase
{
    private readonly IOfferService _offerService;

    public OffersController(IOfferService offerService)
    {
        _offerService = offerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetOffers(
        [FromQuery] string? businessType,
        [FromQuery] string? category,
        [FromQuery] DateTime? date,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] bool? availableOnly)
    {
        var offers = await _offerService.GetOffersAsync(businessType, category, date, minPrice, maxPrice, availableOnly);
        return Ok(offers);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOfferById(Guid id)
    {
        var offer = await _offerService.GetOfferByIdAsync(id);
        if (offer == null) return NotFound(new { message = "Offer not found." });
        return Ok(offer);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateOffer([FromBody] CreateOfferDto dto)
    {
        try
        {
            var offer = await _offerService.CreateOfferAsync(dto);
            return CreatedAtAction(nameof(GetOfferById), new { id = offer.Id }, offer);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateOffer(Guid id, [FromBody] CreateOfferDto dto)
    {
        try
        {
            var offer = await _offerService.UpdateOfferAsync(id, dto);
            return Ok(offer);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteOffer(Guid id)
    {
        var deleted = await _offerService.DeleteOfferAsync(id);
        if (!deleted) return NotFound(new { message = "Offer not found." });
        return NoContent();
    }
}
