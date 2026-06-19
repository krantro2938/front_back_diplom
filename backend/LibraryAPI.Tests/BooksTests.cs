using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using LibraryAPI.Tests.Helpers;
using Xunit;

namespace LibraryAPI.Tests;

public class BooksTests : IClassFixture<TestWebAppFactory>
{
    private readonly TestWebAppFactory _factory;

    public BooksTests(TestWebAppFactory factory)
    {
        _factory = factory;
    }

    // Creates a fresh HTTP client authenticated as a brand-new unique user.
    // Because the API filters all book queries by UserId, each call to this
    // method produces a fully isolated sandbox — no test can see another's data.
    private async Task<HttpClient> AuthClient()
    {
        var client = _factory.CreateClient();
        var email = $"user-{Guid.NewGuid()}@test.com";

        var res = await client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "testuser",
            email,
            password = "password123"
        });

        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        var token = body.GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    // Minimal valid book payload — override individual fields per test as needed
    private static object Book(
        string title = "Test Book",
        string author = "Test Author",
        int status = 0,
        string? genre = null,
        int? rating = null,
        int? pageCount = null) => new
    {
        title, author, status, genre, rating, pageCount,
        isbn          = (string?)null,
        coverUrl      = (string?)null,
        description   = (string?)null,
        notes         = (string?)null,
        currentPage   = (int?)null,
        dateStarted   = (string?)null,
        dateFinished  = (string?)null,
    };

    // ── Authentication guard ────────────────────────────────────────────────

    [Fact]
    public async Task GetBooks_Unauthenticated_ReturnsUnauthorized()
    {
        var client = _factory.CreateClient();
        var res = await client.GetAsync("/api/books");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    // ── Basic CRUD ──────────────────────────────────────────────────────────

    [Fact]
    public async Task GetBooks_EmptyLibrary_ReturnsEmptyArray()
    {
        var client = await AuthClient();
        var res = await client.GetAsync("/api/books");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var books = await res.Content.ReadFromJsonAsync<JsonElement[]>();
        Assert.NotNull(books);
        Assert.Empty(books);
    }

    [Fact]
    public async Task CreateBook_MinimalData_ReturnsCreatedWithId()
    {
        var client = await AuthClient();
        var res = await client.PostAsJsonAsync("/api/books",
            Book("The Great Gatsby", "F. Scott Fitzgerald"));

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("The Great Gatsby", body.GetProperty("title").GetString());
        Assert.Equal("F. Scott Fitzgerald", body.GetProperty("author").GetString());
        Assert.True(body.GetProperty("id").GetInt32() > 0);
    }

    [Fact]
    public async Task CreateBook_AllFields_RoundTripsData()
    {
        var client = await AuthClient();
        var res = await client.PostAsJsonAsync("/api/books", new
        {
            title        = "Crime and Punishment",
            author       = "Fyodor Dostoevsky",
            isbn         = "978-0-14-044913-6",
            genre        = "Classic Fiction",
            coverUrl     = "https://example.com/cover.jpg",
            description  = "A psychological novel.",
            status       = 2,
            rating       = 5,
            notes        = "Brilliant.",
            pageCount    = 551,
            currentPage  = 551,
            dateStarted  = "2024-01-01",
            dateFinished = "2024-02-01",
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Crime and Punishment", body.GetProperty("title").GetString());
        Assert.Equal("978-0-14-044913-6", body.GetProperty("isbn").GetString());
        Assert.Equal("Classic Fiction", body.GetProperty("genre").GetString());
        Assert.Equal(5, body.GetProperty("rating").GetInt32());
        Assert.Equal(551, body.GetProperty("pageCount").GetInt32());
    }

    [Fact]
    public async Task CreateBook_EmptyTitle_ReturnsBadRequest()
    {
        var client = await AuthClient();
        var res = await client.PostAsJsonAsync("/api/books", Book(title: ""));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task GetBook_OwnBook_ReturnsCorrectData()
    {
        var client = await AuthClient();
        var created = await (await client.PostAsJsonAsync("/api/books",
            Book("1984", "George Orwell"))).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var res = await client.GetAsync($"/api/books/{id}");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("1984", body.GetProperty("title").GetString());
    }

    [Fact]
    public async Task UpdateBook_ChangesStatus_ReturnsUpdatedBook()
    {
        var client = await AuthClient();
        var created = await (await client.PostAsJsonAsync("/api/books",
            Book(status: 0))).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var res = await client.PutAsJsonAsync($"/api/books/{id}", Book(status: 2));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(2, body.GetProperty("status").GetInt32());
        Assert.Equal("Finished", body.GetProperty("statusLabel").GetString());
    }

    [Fact]
    public async Task DeleteBook_OwnBook_RemovesItFromLibrary()
    {
        var client = await AuthClient();
        var created = await (await client.PostAsJsonAsync("/api/books",
            Book())).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var deleteRes = await client.DeleteAsync($"/api/books/{id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);

        var getRes = await client.GetAsync($"/api/books/{id}");
        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    // ── Ownership isolation ─────────────────────────────────────────────────

    [Fact]
    public async Task GetBook_AnotherUsersBook_ReturnsNotFound()
    {
        var user1 = await AuthClient();
        var user2 = await AuthClient();

        var created = await (await user1.PostAsJsonAsync("/api/books",
            Book("Private Book"))).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var res = await user2.GetAsync($"/api/books/{id}");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task UpdateBook_AnotherUsersBook_ReturnsNotFound()
    {
        var user1 = await AuthClient();
        var user2 = await AuthClient();

        var created = await (await user1.PostAsJsonAsync("/api/books",
            Book("Secret Book"))).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var res = await user2.PutAsJsonAsync($"/api/books/{id}", Book("Hacked Title"));
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task DeleteBook_AnotherUsersBook_ReturnsNotFound()
    {
        var user1 = await AuthClient();
        var user2 = await AuthClient();

        var created = await (await user1.PostAsJsonAsync("/api/books",
            Book())).Content.ReadFromJsonAsync<JsonElement>();
        var id = created.GetProperty("id").GetInt32();

        var res = await user2.DeleteAsync($"/api/books/{id}");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    // ── Stats ───────────────────────────────────────────────────────────────

    [Fact]
    public async Task GetStats_WithBooks_ReturnsCorrectCounts()
    {
        var client = await AuthClient();
        await client.PostAsJsonAsync("/api/books", Book(status: 0));
        await client.PostAsJsonAsync("/api/books", Book(status: 1));
        await client.PostAsJsonAsync("/api/books", Book(status: 2));
        await client.PostAsJsonAsync("/api/books", Book(status: 2));

        var res = await client.GetAsync("/api/books/stats");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(4, body.GetProperty("total").GetInt32());
        Assert.Equal(1, body.GetProperty("wantToRead").GetInt32());
        Assert.Equal(1, body.GetProperty("reading").GetInt32());
        Assert.Equal(2, body.GetProperty("finished").GetInt32());
        Assert.Equal(0, body.GetProperty("abandoned").GetInt32());
    }

    [Fact]
    public async Task GetStats_RatedBooks_ReturnsCorrectAverageRating()
    {
        var client = await AuthClient();
        await client.PostAsJsonAsync("/api/books", Book(rating: 4, status: 2));
        await client.PostAsJsonAsync("/api/books", Book(rating: 2, status: 2));

        var res = await client.GetAsync("/api/books/stats");
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(3.0, body.GetProperty("averageRating").GetDouble());
    }

    // ── Search & Filter ─────────────────────────────────────────────────────

    [Fact]
    public async Task SearchBooks_ByTitle_ReturnsOnlyMatches()
    {
        var client = await AuthClient();
        await client.PostAsJsonAsync("/api/books", Book("Dune"));
        await client.PostAsJsonAsync("/api/books", Book("Dune Messiah"));
        await client.PostAsJsonAsync("/api/books", Book("Foundation"));

        var res = await client.GetAsync("/api/books?search=dune");
        var books = await res.Content.ReadFromJsonAsync<JsonElement[]>();
        Assert.Equal(2, books!.Length);
        Assert.All(books, b =>
            Assert.Contains("Dune", b.GetProperty("title").GetString()!,
                StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task FilterBooks_ByStatus_ReturnsOnlyMatchingStatus()
    {
        var client = await AuthClient();
        await client.PostAsJsonAsync("/api/books", Book(status: 0));
        await client.PostAsJsonAsync("/api/books", Book(status: 1));
        await client.PostAsJsonAsync("/api/books", Book(status: 2));

        var res = await client.GetAsync("/api/books?status=1");
        var books = await res.Content.ReadFromJsonAsync<JsonElement[]>();
        Assert.Single(books!);
        Assert.Equal(1, books![0].GetProperty("status").GetInt32());
    }

    [Fact]
    public async Task GetGenres_ReturnsDistinctSortedList()
    {
        var client = await AuthClient();
        await client.PostAsJsonAsync("/api/books", Book(genre: "Fiction"));
        await client.PostAsJsonAsync("/api/books", Book(genre: "Fiction"));
        await client.PostAsJsonAsync("/api/books", Book(genre: "Science"));

        var res = await client.GetAsync("/api/books/genres");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var genres = await res.Content.ReadFromJsonAsync<string[]>();
        Assert.Equal(2, genres!.Length);
        Assert.Contains("Fiction", genres);
        Assert.Contains("Science", genres);
    }
}
