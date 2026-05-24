using System;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.DTOs;

public record BookingDto(
    Guid Id,
    string BookingReference,
    Guid OfferId,
    string OfferTitle,
    Guid SlotId,
    DateTime SlotDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    string CustomerName,
    string CustomerPhone,
    string? CustomerEmail,
    int PeopleCount,
    string? SpecialNote,
    BookingStatus Status,
    DateTime CreatedAt,
    string BusinessName
);

public record CreateBookingDto(
    Guid OfferId,
    Guid SlotId,
    string CustomerName,
    string CustomerPhone,
    string? CustomerEmail,
    int PeopleCount,
    string? SpecialNote
);

public record UpdateBookingStatusDto(
    BookingStatus Status
);
