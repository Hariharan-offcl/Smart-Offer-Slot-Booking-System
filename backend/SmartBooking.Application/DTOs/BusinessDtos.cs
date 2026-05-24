using System;

namespace SmartBooking.Application.DTOs;

public record BusinessDto(
    Guid Id,
    string Name,
    string BusinessType,
    string OwnerName,
    string Phone,
    string Email,
    string Address,
    string City,
    string? LogoUrl,
    TimeSpan OpeningTime,
    TimeSpan ClosingTime
);

public record CreateBusinessDto(
    string Name,
    string BusinessType,
    string OwnerName,
    string Phone,
    string Email,
    string Address,
    string City,
    string? LogoUrl,
    TimeSpan OpeningTime,
    TimeSpan ClosingTime
);
