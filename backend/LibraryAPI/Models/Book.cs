namespace LibraryAPI.Models;

public class Book
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public string? ISBN { get; set; }
    public string? Genre { get; set; }
    public string? CoverUrl { get; set; }
    public string? Description { get; set; }
    public ReadingStatus Status { get; set; } = ReadingStatus.WantToRead;
    public int? Rating { get; set; }
    public string? Notes { get; set; }
    public DateTime DateAdded { get; set; } = DateTime.UtcNow;
    public DateTime? DateStarted { get; set; }
    public DateTime? DateFinished { get; set; }
    public int? PageCount { get; set; }
    public int? CurrentPage { get; set; }
}

public enum ReadingStatus
{
    WantToRead = 0,
    Reading = 1,
    Finished = 2,
    Abandoned = 3
}
