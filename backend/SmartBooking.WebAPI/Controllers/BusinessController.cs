using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using System.Threading.Tasks;

namespace SmartBooking.WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BusinessController : ControllerBase
{
    private readonly IBusinessService _businessService;

    public BusinessController(IBusinessService businessService)
    {
        _businessService = businessService;
    }

    [HttpGet]
    public async Task<IActionResult> GetProfile()
    {
        var profile = await _businessService.GetProfileAsync();
        if (profile == null) return NotFound(new { message = "No business profile created yet." });
        return Ok(profile);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateOrUpdateProfile([FromBody] CreateBusinessDto dto)
    {
        var profile = await _businessService.CreateOrUpdateProfileAsync(dto);
        return Ok(profile);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProfile(System.Guid id, [FromBody] CreateBusinessDto dto)
    {
        var profile = await _businessService.CreateOrUpdateProfileAsync(dto);
        return Ok(profile);
    }
}
