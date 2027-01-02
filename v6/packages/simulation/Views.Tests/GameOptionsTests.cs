using Misfits.Core;
using Misfits.NewGame;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>What is asked of one game in the options.</summary>
public sealed class GameOptionsTests
{
    private readonly TestGame _game = YoungCompany.New();

    private GameOptionsView View => _game.Now.GameOptionsView();

    [Fact]
    public void TheDifficultyGoesDownStepByStepAndThenNoFurther()
    {
        int steps = 0;
        for (; View.Easier is { } easier; steps++)
        {
            _game.Must(easier.Does);
            Assert.Equal(easier.To, View.Difficulty);
        }
        Assert.Equal(_game.Now.Defs<GameDifficulty>().Count - 1, steps);
    }

    [Fact]
    public void OneOrientationIsTurnedAndTheOthersStay()
    {
        Assert.Equal(7, View.Steps.Count);
        Assert.Equal(new Key<Trait>("straight"), View.Orientations[0].Trait);
        int usual = View.Orientations[0].Step;
        Assert.All(View.Orientations, row => Assert.Equal(usual, row.Step));
        _game.Must(_game.Now.Turned(View.Orientations[1].Trait, usual + 1));
        _game.Must(_game.Now.Turned(View.Orientations[2].Trait, 0));
        Assert.Equal([usual, usual + 1, 0, usual], View.Orientations.Select(row => row.Step));
        _game.Must(_game.Now.Turned(View.Orientations[1].Trait, usual));
        Assert.Equal([usual, usual, 0, usual], View.Orientations.Select(row => row.Step));
    }

    [Fact]
    public void WhoIsSeenAndWhetherThereAreChildren()
    {
        Assert.Equal((0, true), (View.ShownNow, View.HasChildren));
        for (int choice = 0; choice < View.Shown.Count; choice++)
        {
            _game.Must(GameOptionsShown.ShowsOnly(choice));
            Assert.Equal(choice, View.ShownNow);
        }
        _game.Must(new Relations.SetChildren(AreWanted: false));
        Assert.False(View.HasChildren);
    }
}
