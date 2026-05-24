using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.Interfaces;

public interface IBookingService
{
    Task<BookingDto> CreateBookingAsync(CreateBookingDto dto);
    Task<IEnumerable<BookingDto>> GetBookingsAsync();
    Task<BookingDto?> GetBookingByIdAsync(Guid id);
    Task<BookingDto> UpdateBookingStatusAsync(Guid id, BookingStatus status);
}
