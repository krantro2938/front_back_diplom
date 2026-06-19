using System.ComponentModel.DataAnnotations;
using LibraryAPI.Models;

namespace LibraryAPI.DTOs;

public record CreateBookRequest(
    [Required][MinLength(1)] string Title,
    [Required][MinLength(1)] string Author,
    string? ISBN,
    string? Genre,
    string? CoverUrl,
    string? Description,
    ReadingStatus Status,
    int? Rating,
    string? Notes,
    int? PageCount,
    int? CurrentPage,
    DateTime? DateStarted,
    DateTime? DateFinished
);

public record UpdateBookRequest(
    [Required][MinLength(1)] string Title,
    [Required][MinLength(1)] string Author,
    string? ISBN,
    string? Genre,
    string? CoverUrl,
    string? Description,
    ReadingStatus Status,
    int? Rating,
    string? Notes,
    int? PageCount,
    int? CurrentPage,
    DateTime? DateStarted,
    DateTime? DateFinished
);

public record BookResponse(
    int Id,
    string Title,
    string Author,
    string? ISBN,
    string? Genre,
    string? CoverUrl,
    string? Description,
    ReadingStatus Status,
    string StatusLabel,
    int? Rating,
    string? Notes,
    DateTime DateAdded,
    DateTime? DateStarted,
    DateTime? DateFinished,
    int? PageCount,
    int? CurrentPage,
    int? ReadingProgress
);

public record StatsResponse(
    int Total,
    int WantToRead,
    int Reading,
    int Finished,
    int Abandoned,
    double AverageRating,
    int TotalPagesRead,
    Dictionary<string, int> GenreBreakdown,
    List<BookResponse> RecentlyAdded
);
