using System.Security.Claims;
using LibraryAPI.Data;
using LibraryAPI.DTOs;
using LibraryAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BooksController : ControllerBase
{
    private readonly AppDbContext _db;

    public BooksController(AppDbContext db)
    {
        _db = db;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static BookResponse ToResponse(Book b) => new(
        b.Id, b.Title, b.Author, b.ISBN, b.Genre, b.CoverUrl, b.Description,
        b.Status, StatusLabel(b.Status), b.Rating, b.Notes,
        b.DateAdded, b.DateStarted, b.DateFinished, b.PageCount, b.CurrentPage,
        b.PageCount.HasValue && b.PageCount > 0 && b.CurrentPage.HasValue
            ? (int)Math.Round((double)b.CurrentPage.Value / b.PageCount.Value * 100)
            : null
    );

    private static string StatusLabel(ReadingStatus s) => s switch
    {
        ReadingStatus.WantToRead => "Want to Read",
        ReadingStatus.Reading => "Reading",
        ReadingStatus.Finished => "Finished",
        ReadingStatus.Abandoned => "Abandoned",
        _ => "Unknown"
    };

    [HttpGet]
    public async Task<IActionResult> GetBooks(
        [FromQuery] string? search,
        [FromQuery] string? genre,
        [FromQuery] ReadingStatus? status,
        [FromQuery] string? sort = "dateAdded",
        [FromQuery] string? order = "desc")
    {
        var query = _db.Books.Where(b => b.UserId == GetUserId()).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(b =>
                b.Title.ToLower().Contains(search.ToLower()) ||
                b.Author.ToLower().Contains(search.ToLower()));

        if (!string.IsNullOrWhiteSpace(genre))
            query = query.Where(b => b.Genre == genre);

        if (status.HasValue)
            query = query.Where(b => b.Status == status.Value);

        query = sort switch
        {
            "title" => order == "asc" ? query.OrderBy(b => b.Title) : query.OrderByDescending(b => b.Title),
            "author" => order == "asc" ? query.OrderBy(b => b.Author) : query.OrderByDescending(b => b.Author),
            "rating" => order == "asc" ? query.OrderBy(b => b.Rating) : query.OrderByDescending(b => b.Rating),
            _ => order == "asc" ? query.OrderBy(b => b.DateAdded) : query.OrderByDescending(b => b.DateAdded)
        };

        var books = await query.Select(b => ToResponse(b)).ToListAsync();
        return Ok(books);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetBook(int id)
    {
        var book = await _db.Books.FirstOrDefaultAsync(b => b.Id == id && b.UserId == GetUserId());
        return book == null ? NotFound() : Ok(ToResponse(book));
    }

    [HttpPost]
    public async Task<IActionResult> CreateBook([FromBody] CreateBookRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var book = new Book
        {
            UserId = GetUserId(),
            Title = request.Title.Trim(),
            Author = request.Author.Trim(),
            ISBN = request.ISBN?.Trim(),
            Genre = request.Genre?.Trim(),
            CoverUrl = request.CoverUrl?.Trim(),
            Description = request.Description?.Trim(),
            Status = request.Status,
            Rating = request.Rating,
            Notes = request.Notes?.Trim(),
            PageCount = request.PageCount,
            CurrentPage = request.CurrentPage,
            DateStarted = request.DateStarted,
            DateFinished = request.DateFinished
        };

        _db.Books.Add(book);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetBook), new { id = book.Id }, ToResponse(book));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateBook(int id, [FromBody] UpdateBookRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var book = await _db.Books.FirstOrDefaultAsync(b => b.Id == id && b.UserId == GetUserId());
        if (book == null) return NotFound();

        book.Title = request.Title.Trim();
        book.Author = request.Author.Trim();
        book.ISBN = request.ISBN?.Trim();
        book.Genre = request.Genre?.Trim();
        book.CoverUrl = request.CoverUrl?.Trim();
        book.Description = request.Description?.Trim();
        book.Status = request.Status;
        book.Rating = request.Rating;
        book.Notes = request.Notes?.Trim();
        book.PageCount = request.PageCount;
        book.CurrentPage = request.CurrentPage;
        book.DateStarted = request.DateStarted;
        book.DateFinished = request.DateFinished;

        await _db.SaveChangesAsync();
        return Ok(ToResponse(book));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await _db.Books.FirstOrDefaultAsync(b => b.Id == id && b.UserId == GetUserId());
        if (book == null) return NotFound();

        _db.Books.Remove(book);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var books = await _db.Books.Where(b => b.UserId == GetUserId()).ToListAsync();

        var rated = books.Where(b => b.Rating.HasValue).ToList();
        var genreBreakdown = books
            .Where(b => !string.IsNullOrEmpty(b.Genre))
            .GroupBy(b => b.Genre!)
            .ToDictionary(g => g.Key, g => g.Count());

        var recent = books
            .OrderByDescending(b => b.DateAdded)
            .Take(5)
            .Select(ToResponse)
            .ToList();

        return Ok(new StatsResponse(
            Total: books.Count,
            WantToRead: books.Count(b => b.Status == ReadingStatus.WantToRead),
            Reading: books.Count(b => b.Status == ReadingStatus.Reading),
            Finished: books.Count(b => b.Status == ReadingStatus.Finished),
            Abandoned: books.Count(b => b.Status == ReadingStatus.Abandoned),
            AverageRating: rated.Count > 0 ? Math.Round(rated.Average(b => b.Rating!.Value), 1) : 0,
            TotalPagesRead: books.Where(b => b.Status == ReadingStatus.Finished && b.PageCount.HasValue)
                                 .Sum(b => b.PageCount!.Value),
            GenreBreakdown: genreBreakdown,
            RecentlyAdded: recent
        ));
    }

    [HttpGet("genres")]
    public async Task<IActionResult> GetGenres()
    {
        var genres = await _db.Books
            .Where(b => b.UserId == GetUserId() && b.Genre != null)
            .Select(b => b.Genre!)
            .Distinct()
            .OrderBy(g => g)
            .ToListAsync();

        return Ok(genres);
    }
}
