using System;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;

namespace SmartBooking.Application.Interfaces;

public interface IBusinessService
{
    Task<BusinessDto?> GetProfileAsync();
    Task<BusinessDto> CreateOrUpdateProfileAsync(CreateBusinessDto dto);
}
