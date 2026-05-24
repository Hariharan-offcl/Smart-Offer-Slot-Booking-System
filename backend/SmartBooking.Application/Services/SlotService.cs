using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.Services;

public class SlotService : ISlotService
{
    private readonly IUnitOfWork _unitOfWork;

    public SlotService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<SlotDto> CreateSlotAsync(CreateSlotDto dto)
    {
        var slot = new OfferSlot
        {
            Id = Guid.NewGuid(),
            OfferId = dto.OfferId,
            SlotDate = dto.SlotDate,
            StartTime = dto.StartTime,
            EndTime = dto.EndTime,
            Capacity = dto.Capacity,
            BookedCount = 0,
            Status = SlotStatus.Available,
            CreatedAt = DateTime.UtcNow,
            Version = Guid.NewGuid()
        };

        await _unitOfWork.Repository<OfferSlot>().AddAsync(slot);
        await _unitOfWork.CompleteAsync();

        return MapToDto(slot);
    }

    public async Task<IEnumerable<SlotDto>> GetSlotsAsync()
    {
        var slots = await _unitOfWork.Repository<OfferSlot>().GetAllAsync();
        return slots.Select(MapToDto).ToList();
    }

    public async Task<IEnumerable<SlotDto>> GetSlotsByOfferIdAsync(Guid offerId)
    {
        var slots = _unitOfWork.Repository<OfferSlot>().Find(s => s.OfferId == offerId).ToList();
        return slots.Select(MapToDto).ToList();
    }

    public async Task<SlotDto> UpdateSlotAsync(Guid id, UpdateSlotDto dto)
    {
        var repository = _unitOfWork.Repository<OfferSlot>();
        var slot = await repository.GetByIdAsync(id) ?? throw new KeyNotFoundException("Slot not found.");

        slot.SlotDate = dto.SlotDate;
        slot.StartTime = dto.StartTime;
        slot.EndTime = dto.EndTime;
        slot.Capacity = dto.Capacity;
        slot.Status = dto.Status;
        slot.Version = Guid.NewGuid(); // Update concurrency token on edit

        repository.Update(slot);
        await _unitOfWork.CompleteAsync();

        return MapToDto(slot);
    }

    public async Task<bool> DeleteSlotAsync(Guid id)
    {
        var repository = _unitOfWork.Repository<OfferSlot>();
        var slot = await repository.GetByIdAsync(id);
        if (slot == null) return false;

        repository.Remove(slot);
        await _unitOfWork.CompleteAsync();
        return true;
    }

    private static SlotDto MapToDto(OfferSlot slot)
    {
        return new SlotDto(
            slot.Id,
            slot.OfferId,
            slot.SlotDate,
            slot.StartTime,
            slot.EndTime,
            slot.Capacity,
            slot.BookedCount,
            slot.Capacity - slot.BookedCount,
            slot.Status,
            slot.Version
        );
    }
}
