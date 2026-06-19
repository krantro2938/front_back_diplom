using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LibraryAPI.Tests.Helpers;
using Xunit;

namespace LibraryAPI.Tests;

public class AuthTests : IClassFixture<TestWebAppFactory>
{
    private readonly HttpClient _client;

    public AuthTests(TestWebAppFactory factory)
    {
        _client = factory.CreateClient();
    }

    // ── Register ────────────────────────────────────────────────────────────

    [Fact]
    public async Task Register_ValidData_ReturnsOkWithToken()
    {
        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "alice",
            email = $"alice-{Guid.NewGuid()}@example.com",
            password = "password123"
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        var token = body.GetProperty("token").GetString();
        Assert.NotNull(token);
        Assert.NotEmpty(token);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ReturnsBadRequest()
    {
        var email = $"dup-{Guid.NewGuid()}@example.com";

        await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "user1", email, password = "password123"
        });

        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "user2", email, password = "password456"
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Register_InvalidEmail_ReturnsBadRequest()
    {
        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "bob",
            email = "not-an-email",
            password = "password123"
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Register_PasswordTooShort_ReturnsBadRequest()
    {
        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "carol",
            email = $"carol-{Guid.NewGuid()}@example.com",
            password = "abc"
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Register_ReturnsCorrectUsernameAndEmail()
    {
        var email = $"dave-{Guid.NewGuid()}@example.com";

        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "dave",
            email,
            password = "password123"
        });

        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("dave", body.GetProperty("username").GetString());
        Assert.Equal(email, body.GetProperty("email").GetString());
    }

    // ── Login ───────────────────────────────────────────────────────────────

    [Fact]
    public async Task Login_ValidCredentials_ReturnsOkWithToken()
    {
        var email = $"eve-{Guid.NewGuid()}@example.com";
        await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "eve", email, password = "password123"
        });

        var res = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            email, password = "password123"
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.NotNull(body.GetProperty("token").GetString());
    }

    [Fact]
    public async Task Login_WrongPassword_ReturnsUnauthorized()
    {
        var email = $"frank-{Guid.NewGuid()}@example.com";
        await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = "frank", email, password = "correctpassword"
        });

        var res = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            email, password = "wrongpassword"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Login_NonexistentEmail_ReturnsUnauthorized()
    {
        var res = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            email = "nobody@example.com",
            password = "password123"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }
}
