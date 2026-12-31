using Misfits.Core;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>Good or bad against these: Fight.md rule 41.</summary>
public sealed class SignsTests
{
    private readonly TestGame _game = Company.New();

    [Theory]
    [InlineData("melee", "fae", null, null, "+fight/weak")]
    [InlineData("melee", "beasts", null, null)]
    [InlineData("melee", "ghosts", null, null, "-fight/resists")]
    [InlineData("melee", "beasts", "thorns", null, "-fight/hurt-back")]
    [InlineData("magic", "beasts", "thorns", null, "+fight/not-hurt-back")]
    [InlineData("magic", "beasts", "mirrored", null, "-fight/hurt-back")]
    [InlineData("ranged", "beasts", "ethereal", null, "-fight/hits-less")]
    [InlineData("spirit", "beasts", "ethereal", null, "+fight/hits-whole")]
    [InlineData("melee", "beasts", "thorns", "corrosive-coating")]
    [InlineData("melee", "beasts", "thorns", "venom-coating", "-fight/hurt-back")]
    [InlineData("melee", "beasts", "ironclad", null)] // the same for everybody
    public void ASignSaysWhatARuleDoes(string of, string kind, string? mod, string? item, params string[] signs)
    {
        Id<Unit> unit = _game.JoinsPlain(Standing.Merc, of, 1);
        _game.FightsWith(unit, new(new(of), Star.Lowest, new("attack"), []) { Style = _game.Now.Defs<Style>()[0].Key });
        Assert.Equal(signs, _game.Now.SignsOf(unit, new(kind), mod is null ? [] : [new(mod)], item is null ? [] : [new(item)]).Select(sign => $"{(sign.IsGood ? "+" : "-")}{sign.Why.Key}"));
    }

    [Fact]
    public void AnItemOfThePackAnswers()
    {
        Assert.Equal(new Key<BattleItem>("melting-coating"), _game.Now.AnswerTo(new("ironclad"), [new("map"), new("melting-coating")]));
        Assert.Null(_game.Now.AnswerTo(new("ironclad"), [new("map")]));
    }
}
