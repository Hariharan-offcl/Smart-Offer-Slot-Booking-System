using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;

namespace SmartBooking.Application.Interfaces;

public interface ISlotService
{
    Task<SlotDto> CreateSlotAsync(CreateSlotDto dto);
    Task<IEnumerable<SlotDto>> GetSlotsAsync();
    Task<IEnumerable<SlotDto>> GetSlotsByOfferIdAsync(Guid offerId);
    Task<SlotDto> UpdateSlotAsync(Guid id, UpdateSlotDto dto);
    Task<bool> DeleteSlotAsync(Guid id);
}
