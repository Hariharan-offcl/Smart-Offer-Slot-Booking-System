using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;

namespace SmartBooking.Application.Interfaces;

public interface IOfferService
{
    Task<OfferDto> CreateOfferAsync(CreateOfferDto dto);
    Task<IEnumerable<OfferDto>> GetOffersAsync(
        string? businessType,
        string? category,
        DateTime? date,
        decimal? minPrice,
        decimal? maxPrice,
        bool? availableOnly
    );
    Task<OfferDto?> GetOfferByIdAsync(Guid id);
    Task<OfferDto> UpdateOfferAsync(Guid id, CreateOfferDto dto);
    Task<bool> DeleteOfferAsync(Guid id);
}
