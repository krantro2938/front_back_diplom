using LibraryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Users.AnyAsync()) return;

        var user = new User
        {
            Username = "Alex",
            Email = "demo@librarium.app",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"),
            CreatedAt = DateTime.UtcNow,
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var books = new List<Book>
        {
            new()
            {
                UserId = user.Id,
                Title = "Dune",
                Author = "Frank Herbert",
                ISBN = "9780441013593",
                Genre = "Science Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780441013593-L.jpg",
                Description = "Set in the distant future amidst a feudal interstellar society, Dune tells the story of young Paul Atreides as his family takes control of the desert planet Arrakis — the only source of the most valuable substance in the universe.",
                Status = ReadingStatus.Finished,
                Rating = 5,
                Notes = "One of the greatest science fiction novels ever written. The world-building is absolutely breathtaking — politics, religion, ecology all woven into a single epic. Will definitely re-read.",
                PageCount = 412, CurrentPage = 412,
                DateAdded = new DateTime(2026, 1, 10),
                DateStarted = new DateTime(2026, 1, 10),
                DateFinished = new DateTime(2026, 2, 5),
            },
            new()
            {
                UserId = user.Id,
                Title = "1984",
                Author = "George Orwell",
                ISBN = "9780451524935",
                Genre = "Dystopian Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
                Description = "A dystopian novel set in a totalitarian society where the Party exercises total control over every aspect of life. Winston Smith secretly rebels against the oppressive regime.",
                Status = ReadingStatus.Finished,
                Rating = 5,
                Notes = "Terrifying in how relevant it still feels. \"Big Brother is watching you\" hits differently in the age of surveillance capitalism.",
                PageCount = 328, CurrentPage = 328,
                DateAdded = new DateTime(2025, 11, 15),
                DateStarted = new DateTime(2025, 11, 15),
                DateFinished = new DateTime(2025, 12, 1),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Name of the Wind",
                Author = "Patrick Rothfuss",
                ISBN = "9780756404741",
                Genre = "Fantasy",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780756404741-L.jpg",
                Description = "A young man grows up to be the most notorious wizard his world has ever seen. He is telling the story of his life — the story of a man called Kvothe.",
                Status = ReadingStatus.Finished,
                Rating = 5,
                Notes = "The prose is genuinely beautiful. Rothfuss writes fantasy like it's literary fiction. Absolutely devoured this in four days.",
                PageCount = 662, CurrentPage = 662,
                DateAdded = new DateTime(2025, 9, 3),
                DateStarted = new DateTime(2025, 9, 3),
                DateFinished = new DateTime(2025, 9, 20),
            },
            new()
            {
                UserId = user.Id,
                Title = "Sapiens: A Brief History of Humankind",
                Author = "Yuval Noah Harari",
                ISBN = "9780062316110",
                Genre = "Non-Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780062316110-L.jpg",
                Description = "A survey of the history of humankind from the Stone Age to the twenty-first century, focusing on how Homo sapiens came to dominate the planet.",
                Status = ReadingStatus.Reading,
                Notes = "The chapter on the Agricultural Revolution completely changed how I think about human progress.",
                PageCount = 443, CurrentPage = 218,
                DateAdded = new DateTime(2026, 4, 1),
                DateStarted = new DateTime(2026, 4, 1),
            },
            new()
            {
                UserId = user.Id,
                Title = "Crime and Punishment",
                Author = "Fyodor Dostoevsky",
                ISBN = "9780140449136",
                Genre = "Classic Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg",
                Description = "A psychological novel following the mental anguish of Raskolnikov, an impoverished ex-student who formulates a plan to kill a pawnbroker — and then must live with the consequences.",
                Status = ReadingStatus.Reading,
                Notes = "Dense but gripping. The psychological depth is remarkable — Dostoevsky really gets inside Raskolnikov's paranoid mind.",
                PageCount = 551, CurrentPage = 192,
                DateAdded = new DateTime(2026, 5, 20),
                DateStarted = new DateTime(2026, 5, 20),
            },
            new()
            {
                UserId = user.Id,
                Title = "Atomic Habits",
                Author = "James Clear",
                ISBN = "9780735211292",
                Genre = "Self-Help",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
                Description = "An easy and proven way to build good habits and break bad ones. Tiny changes, remarkable results — the transformative power of 1% improvements.",
                Status = ReadingStatus.Finished,
                Rating = 4,
                Notes = "Practical and actionable. The \"identity-based habits\" concept really stuck with me. Already applied the two-minute rule to my reading habit.",
                PageCount = 320, CurrentPage = 320,
                DateAdded = new DateTime(2025, 10, 10),
                DateStarted = new DateTime(2025, 10, 10),
                DateFinished = new DateTime(2025, 10, 28),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Hitchhiker's Guide to the Galaxy",
                Author = "Douglas Adams",
                ISBN = "9780345391803",
                Genre = "Science Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780345391803-L.jpg",
                Description = "Seconds before the Earth is demolished to make way for a hyperspace bypass, Arthur Dent is whisked off the planet by his friend Ford Prefect — and the madcap adventure through time and space begins.",
                Status = ReadingStatus.Finished,
                Rating = 5,
                Notes = "The answer is 42. Pure comic genius from start to finish.",
                PageCount = 193, CurrentPage = 193,
                DateAdded = new DateTime(2025, 8, 14),
                DateStarted = new DateTime(2025, 8, 14),
                DateFinished = new DateTime(2025, 8, 19),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Great Gatsby",
                Author = "F. Scott Fitzgerald",
                ISBN = "9780743273565",
                Genre = "Classic Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
                Description = "Set in the Jazz Age on Long Island, the novel depicts Nick Carraway's interactions with the mysterious Jay Gatsby and his obsession to reunite with his former lover Daisy Buchanan.",
                Status = ReadingStatus.Finished,
                Rating = 3,
                Notes = "Beautifully written but I found Gatsby himself quite hollow as a character. The prose style is undeniably gorgeous though.",
                PageCount = 180, CurrentPage = 180,
                DateAdded = new DateTime(2025, 7, 1),
                DateStarted = new DateTime(2025, 7, 1),
                DateFinished = new DateTime(2025, 7, 8),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Alchemist",
                Author = "Paulo Coelho",
                ISBN = "9780062315007",
                Genre = "Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
                Description = "A magical fable about following your dream. A young Andalusian shepherd goes on a journey to find a worldly treasure, but discovers the true riches along the way.",
                Status = ReadingStatus.Finished,
                Rating = 4,
                Notes = "Short and deeply inspiring. \"When you want something, all the universe conspires in helping you to achieve it.\"",
                PageCount = 208, CurrentPage = 208,
                DateAdded = new DateTime(2025, 6, 12),
                DateStarted = new DateTime(2025, 6, 12),
                DateFinished = new DateTime(2025, 6, 14),
            },
            new()
            {
                UserId = user.Id,
                Title = "Harry Potter and the Philosopher's Stone",
                Author = "J.K. Rowling",
                ISBN = "9780439708180",
                Genre = "Fantasy",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780439708180-L.jpg",
                Description = "Harry Potter has never even heard of Hogwarts when the letters start dropping on the doormat. A story of a young boy who discovers he is a wizard and enters a magical world.",
                Status = ReadingStatus.Finished,
                Rating = 5,
                Notes = "Re-read this as an adult and appreciated so many things I missed as a kid. The world-building is effortlessly charming.",
                PageCount = 309, CurrentPage = 309,
                DateAdded = new DateTime(2025, 12, 20),
                DateStarted = new DateTime(2025, 12, 20),
                DateFinished = new DateTime(2025, 12, 25),
            },
            new()
            {
                UserId = user.Id,
                Title = "Clean Code",
                Author = "Robert C. Martin",
                ISBN = "9780132350884",
                Genre = "Technology",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
                Description = "A handbook of agile software craftsmanship. Even bad code can function. But if code isn't clean, it can bring a development organization to its knees.",
                Status = ReadingStatus.WantToRead,
                PageCount = 431,
                DateAdded = new DateTime(2026, 3, 15),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Pragmatic Programmer",
                Author = "David Thomas",
                ISBN = "9780201616224",
                Genre = "Technology",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780201616224-L.jpg",
                Description = "From journeyman to master — a collection of tips and wisdom about the art of software development, covering the personal responsibility of a software developer.",
                Status = ReadingStatus.WantToRead,
                PageCount = 352,
                DateAdded = new DateTime(2026, 4, 20),
            },
            new()
            {
                UserId = user.Id,
                Title = "Deep Work",
                Author = "Cal Newport",
                ISBN = "9781455586691",
                Genre = "Self-Help",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
                Description = "Rules for focused success in a distracted world. Deep work is the ability to focus without distraction on a cognitively demanding task — a skill that is becoming increasingly rare.",
                Status = ReadingStatus.WantToRead,
                PageCount = 296,
                DateAdded = new DateTime(2026, 5, 5),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Brothers Karamazov",
                Author = "Fyodor Dostoevsky",
                ISBN = "9780374528379",
                Genre = "Classic Fiction",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780374528379-L.jpg",
                Description = "Dostoevsky's final and greatest novel — a passionate philosophical exploration of faith, doubt, free will, and morality set in 19th-century Russia.",
                Status = ReadingStatus.WantToRead,
                PageCount = 796,
                DateAdded = new DateTime(2026, 6, 1),
            },
            new()
            {
                UserId = user.Id,
                Title = "The Hobbit",
                Author = "J.R.R. Tolkien",
                ISBN = "9780547928227",
                Genre = "Fantasy",
                CoverUrl = "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
                Description = "Bilbo Baggins is a respectable hobbit who has his quiet life turned upside down when the wizard Gandalf and thirteen dwarves arrive on his doorstep.",
                Status = ReadingStatus.Abandoned,
                Rating = 2,
                Notes = "Couldn't get into it after reading Dune and Name of the Wind. The pacing felt too slow. Maybe I'll try again later.",
                PageCount = 310, CurrentPage = 87,
                DateAdded = new DateTime(2026, 2, 10),
                DateStarted = new DateTime(2026, 2, 10),
            },
        };

        db.Books.AddRange(books);
        await db.SaveChangesAsync();
    }
}
