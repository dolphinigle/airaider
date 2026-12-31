using Misfits.Core;
using Xunit;

namespace Misfits.Asks.Tests;

public sealed class FieldTests
{
    private static string? Of(Field field, params string[] texts) => field.Checked(texts.ToSeq()) is { } good ? string.Join("|", good) : null;

    [Theory]
    [InlineData("Ann: 'Let's go.'", "Let's go.")]
    [InlineData("ann (laughing): “Let's  go.”", "Let's go.")]
    [InlineData("Remember: never run.", "Remember: never run.")]
    [InlineData("'Tis late, my friend.", "'Tis late, my friend.")]
    [InlineData("  Two\n lines ", "Two lines")]
    [InlineData("{name} is here", null)]
    [InlineData("", null)]
    [InlineData("This one is quite a bit too long for it.", null)]
    public void ATextIsCleanedThenChecked(string text, string? clean) => Assert.Equal(clean, Of(Field.Text("line", 30, speakers: ["Ann Hill"]), text));

    [Fact]
    public void LimitsOfAText()
    {
        Assert.Null(Of(Field.Text("line", 100, mostWords: 2), "one two three"));
        Assert.Null(Of(Field.Text("line", 100, mayHaveDigits: false), "All 3 of us."));
        Assert.Null(Of(Field.Text("line", 100, leastLetters: 8), "Short"));
        Assert.Null(Of(Field.Text("line", 100), "one", "two"));
    }

    [Theory]
    [InlineData("The Lucky", "The Lucky")]
    [InlineData("\"Émile's Bane\".", "Émile's Bane")]
    [InlineData("Number 7", null)]
    [InlineData("Дракон", null)]
    [InlineData("Far too many words here", null)]
    public void ANameIsLatinWithoutDigits(string text, string? clean) => Assert.Equal(clean, Of(Field.NameOf("name", 28, 4), text));

    [Fact]
    public void OnlyWhatWasDealt()
    {
        Assert.Equal("Miller", Of(Field.OneOf("background", ["Baker", "Miller"]), " miller "));
        Assert.Null(Of(Field.OneOf("background", ["Baker", "Miller"]), "Blacksmith"));
        Assert.Equal("Joker|Brute", Of(Field.SomeOf("archetypes", ["Brute", "Joker"], 1, 2), "Joker", "joker", "Clown", "Brute"));
        Assert.Null(Of(Field.SomeOf("archetypes", ["Brute", "Joker"], 2, 2), "Joker", "Joker"));
    }

    [Theory]
    [InlineData("Sword Swing", "sword swing")]
    [InlineData("swrod swing", "sword swing")]
    [InlineData("blade", "sword swing")]
    [InlineData("trumpet", null)]
    public void ANameFromAListMayBeALittleOff(string text, string? found) =>
        Assert.Equal(found, Of(Field.NameFrom("sound", ["sword swing", "bow shot"], new Dictionary<string, string> { ["Blade"] = "sword swing" }), text));

    [Theory]
    [InlineData("412", "412")]
    [InlineData("0", null)]
    [InlineData("-3", null)]
    [InlineData("../412", null)]
    public void AFileIsANumber(string text, string? found) => Assert.Equal(found, Of(Field.FileNumber("file"), text));
}
