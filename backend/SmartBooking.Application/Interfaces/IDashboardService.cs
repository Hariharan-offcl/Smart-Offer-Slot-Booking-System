using System.Threading.Tasks;
using SmartBooking.Application.DTOs;

namespace SmartBooking.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}
