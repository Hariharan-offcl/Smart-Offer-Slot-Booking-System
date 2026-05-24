using System;
using System.Linq;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;

namespace SmartBooking.Application.Services;

public class BusinessService : IBusinessService
{
    private readonly IUnitOfWork _unitOfWork;

    public BusinessService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<BusinessDto?> GetProfileAsync()
    {
        var businesses = await _unitOfWork.Repository<Business>().GetAllAsync();
        var business = businesses.FirstOrDefault();

        if (business == null) return null;

        return MapToDto(business);
    }

    public async Task<BusinessDto> CreateOrUpdateProfileAsync(CreateBusinessDto dto)
    {
        var repository = _unitOfWork.Repository<Business>();
        var businesses = await repository.GetAllAsync();
        var business = businesses.FirstOrDefault();

        if (business == null)
        {
            business = new Business
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                BusinessType = dto.BusinessType,
                OwnerName = dto.OwnerName,
                Phone = dto.Phone,
                Email = dto.Email,
                Address = dto.Address,
                City = dto.City,
                LogoUrl = dto.LogoUrl,
                OpeningTime = dto.OpeningTime,
                ClosingTime = dto.ClosingTime,
                CreatedAt = DateTime.UtcNow
            };
            await repository.AddAsync(business);
        }
        else
        {
            business.Name = dto.Name;
            business.BusinessType = dto.BusinessType;
            business.OwnerName = dto.OwnerName;
            business.Phone = dto.Phone;
            business.Email = dto.Email;
            business.Address = dto.Address;
            business.City = dto.City;
            business.LogoUrl = dto.LogoUrl;
            business.OpeningTime = dto.OpeningTime;
            business.ClosingTime = dto.ClosingTime;
            repository.Update(business);
        }

        await _unitOfWork.CompleteAsync();
        return MapToDto(business);
    }

    private static BusinessDto MapToDto(Business business)
    {
        return new BusinessDto(
            business.Id,
            business.Name,
            business.BusinessType,
            business.OwnerName,
            business.Phone,
            business.Email,
            business.Address,
            business.City,
            business.LogoUrl,
            business.OpeningTime,
            business.ClosingTime
        );
    }
}
