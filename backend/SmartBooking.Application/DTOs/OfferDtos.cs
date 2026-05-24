using System;
using System.Collections.Generic;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.DTOs;

public record OfferDto(
    Guid Id,
    Guid BusinessId,
    string BusinessName,
    string Title,
    string Description,
    string Category,
    decimal OriginalPrice,
    decimal OfferPrice,
    decimal DiscountPercentage,
    DateTime StartDate,
    DateTime EndDate,
    int MaxBookingPerCustomer,
    string TermsAndConditions,
    OfferStatus Status,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<SlotDto> Slots
);

public record CreateOfferDto(
    Guid BusinessId,
    string Title,
    string Description,
    string Category,
    decimal OriginalPrice,
    decimal OfferPrice,
    decimal DiscountPercentage,
    DateTime StartDate,
    DateTime EndDate,
    int MaxBookingPerCustomer,
    string TermsAndConditions,
    OfferStatus Status
);
