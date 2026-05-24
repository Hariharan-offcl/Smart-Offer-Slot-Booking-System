using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.Services;

public class OfferService : IOfferService
{
    private readonly IUnitOfWork _unitOfWork;

    public OfferService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<OfferDto> CreateOfferAsync(CreateOfferDto dto)
    {
        if (dto.OfferPrice >= dto.OriginalPrice)
        {
            throw new ArgumentException("Offer price must be strictly less than original price.");
        }

        var offer = new Offer
        {
            Id = Guid.NewGuid(),
            BusinessId = dto.BusinessId,
            Title = dto.Title,
            Description = dto.Description,
            Category = dto.Category,
            OriginalPrice = dto.OriginalPrice,
            OfferPrice = dto.OfferPrice,
            DiscountPercentage = dto.DiscountPercentage,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            MaxBookingPerCustomer = dto.MaxBookingPerCustomer,
            TermsAndConditions = dto.TermsAndConditions,
            Status = dto.Status,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Repository<Offer>().AddAsync(offer);
        await _unitOfWork.CompleteAsync();

        return await GetOfferByIdAsync(offer.Id) ?? throw new Exception("Error retrieving created offer.");
    }

    public async Task<IEnumerable<OfferDto>> GetOffersAsync(
        string? businessType,
        string? category,
        DateTime? date,
        decimal? minPrice,
        decimal? maxPrice,
        bool? availableOnly)
    {
        var offersList = await _unitOfWork.Repository<Offer>().GetAllAsync();
        var query = offersList.AsQueryable();

        // Apply filters
        if (!string.IsNullOrEmpty(businessType))
        {
            query = query.Where(o => o.Business != null && o.Business.BusinessType.Equals(businessType, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrEmpty(category))
        {
            query = query.Where(o => o.Category.Equals(category, StringComparison.OrdinalIgnoreCase));
        }

        if (date.HasValue)
        {
            var searchDate = date.Value.Date;
            query = query.Where(o => o.StartDate.Date <= searchDate && o.EndDate.Date >= searchDate);
        }

        if (minPrice.HasValue)
        {
            query = query.Where(o => o.OfferPrice >= minPrice.Value);
        }

        if (maxPrice.HasValue)
        {
            query = query.Where(o => o.OfferPrice <= maxPrice.Value);
        }

        if (availableOnly.HasValue && availableOnly.Value)
        {
            // Only show active and unexpired offers
            query = query.Where(o => o.Status == OfferStatus.Active && o.EndDate.Date >= DateTime.UtcNow.Date);
        }

        return query.Select(MapToDto).ToList();
    }

    public async Task<OfferDto?> GetOfferByIdAsync(Guid id)
    {
        var offer = await _unitOfWork.Repository<Offer>().GetByIdAsync(id);
        if (offer == null) return null;

        return MapToDto(offer);
    }

    public async Task<OfferDto> UpdateOfferAsync(Guid id, CreateOfferDto dto)
    {
        if (dto.OfferPrice >= dto.OriginalPrice)
        {
            throw new ArgumentException("Offer price must be strictly less than original price.");
        }

        var repository = _unitOfWork.Repository<Offer>();
        var offer = await repository.GetByIdAsync(id) ?? throw new KeyNotFoundException("Offer not found.");

        offer.Title = dto.Title;
        offer.Description = dto.Description;
        offer.Category = dto.Category;
        offer.OriginalPrice = dto.OriginalPrice;
        offer.OfferPrice = dto.OfferPrice;
        offer.DiscountPercentage = dto.DiscountPercentage;
        offer.StartDate = dto.StartDate;
        offer.EndDate = dto.EndDate;
        offer.MaxBookingPerCustomer = dto.MaxBookingPerCustomer;
        offer.TermsAndConditions = dto.TermsAndConditions;
        offer.Status = dto.Status;
        offer.UpdatedAt = DateTime.UtcNow;

        repository.Update(offer);
        await _unitOfWork.CompleteAsync();

        return MapToDto(offer);
    }

    public async Task<bool> DeleteOfferAsync(Guid id)
    {
        var repository = _unitOfWork.Repository<Offer>();
        var offer = await repository.GetByIdAsync(id);
        if (offer == null) return false;

        repository.Remove(offer);
        await _unitOfWork.CompleteAsync();
        return true;
    }

    private static OfferDto MapToDto(Offer offer)
    {
        var slotDtos = offer.Slots?
            .Select(s => new SlotDto(
                s.Id,
                s.OfferId,
                s.SlotDate,
                s.StartTime,
                s.EndTime,
                s.Capacity,
                s.BookedCount,
                s.Capacity - s.BookedCount,
                s.Status,
                s.Version
            )).ToList() ?? new List<SlotDto>();

        return new OfferDto(
            offer.Id,
            offer.BusinessId,
            offer.Business?.Name ?? string.Empty,
            offer.Title,
            offer.Description,
            offer.Category,
            offer.OriginalPrice,
            offer.OfferPrice,
            offer.DiscountPercentage,
            offer.StartDate,
            offer.EndDate,
            offer.MaxBookingPerCustomer,
            offer.TermsAndConditions,
            offer.Status,
            offer.CreatedAt,
            offer.UpdatedAt,
            slotDtos
        );
    }
}
