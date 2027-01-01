using Misfits.Content;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The names as they are written, for everybody who can earn them.</summary>
public sealed class EpithetWordsTests
{
    private readonly TestGame _game = Company.New();
    private readonly EpithetWords _words = new(TestGame.Folder, "en", new(Texts.Read(TestGame.Folder, "en")));

    [Fact]
    public void NoneIsMissing() => Assert.Empty(EpithetWordsCheck.Of(new(TestGame.Content, GameModules.All()), TestGame.Folder, "en"));

    [Fact]
    public void AMasterCookIsCalledByWhatTheyCook()
    {
        Id<Unit>[] cooks = [.. Enumerable.Range(0, 3).Select(_ => _game.JoinsPlain(Standing.Merc, "cooking", 21))];
        foreach (Id<Unit> cook in cooks) _game.Becomes(cook, who => who with { Archetypes = [new("bard")], Gender = Gender.Man });
        _game.Do(EpithetsModule.Look);
        string?[] names = [.. cooks.Select(cook => _words.NameOf(_game.Now, _game.Now.EpithetsOf(cook).Single(one => one.Epithet.Name == "master-of-cooking").Name))];
        Assert.All(names, Assert.NotNull);
        Assert.Equal(3, names.Distinct().Count());
        Assert.Equal("Master of Cooking", names[2]);
    }

    [Fact]
    public void TheAisNameIsSaidAsItIs() => Assert.Equal("Stockpot", _words.NameOf(_game.Now, new NicknameFromAi("Stockpot")));
}
