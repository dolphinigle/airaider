using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Playback;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>Nothing on a quest's stage moves at one even speed, and nothing said covers a prize (D-1103 point 4350).</summary>
public sealed class MovementTests
{
    [Fact]
    public void EveryCurveBeginsAtItsBeginningAndEndsAtItsEnd() =>
        Assert.All([Curves.Lands, Curves.Springs, Curves.Leaves, Curves.Counts, share => Curves.Walks(share, .18f, .35f), share => Curves.Walks(share, 0, .35f), share => Curves.Walks(share, .18f, 0)], (Func<float, float> curve) =>
        {
            Assert.Equal(0, curve(0), 3);
            Assert.Equal(1, curve(1), 3);
        });

    [Fact]
    public void WhatLandsBrakesAndWhatLeavesSpeedsUp()
    {
        Assert.True(Curves.Lands(.5f) > .8f && Curves.Counts(.5f) > .9f);
        Assert.True(Curves.Leaves(.5f) < .2f);
        Assert.True(Curves.Springs(.7f) > 1);
    }

    [Fact]
    public void WhoeverWalksNeverGoesBackAndStopsWithoutAJerk()
    {
        float[] ways = [.. Enumerable.Range(0, 101).Select(step => Curves.Walks(step / 100f, .18f, .35f))];
        Assert.All(ways.Zip(ways.Skip(1)), pair => Assert.True(pair.Second > pair.First));
        Assert.True(ways[100] - ways[99] < (ways[51] - ways[50]) / 10);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(5)]
    [InlineData(9)]
    [InlineData(16)]
    public void AtHomeNothingSaidCoversAPrizeOrWhatWasLearned(int prizes)
    {
        const float Button = 330;
        (Vector2 learned, Vector2 prize) = (new(580, 128), HomeLayout.PrizeSize(prizes, Button));
        Rect2 said = HomeLayout.Said(learned, prize.Y), page = new(0, 0, BattleStage.Wide, BattleStage.High), button = HomeLayout.Button(new(Button, 90));
        Assert.True(said.Size.Y > 450);
        Assert.All(Enumerable.Range(0, prizes).Select(number => HomeLayout.Prize(number, prizes, prize, Button)), box => Assert.True(page.Encloses(box) && !box.Intersects(said) && !box.Intersects(button)));
        Assert.All(Enumerable.Range(0, 3).Select(number => HomeLayout.Learned(number, 3, learned)), box => Assert.True(page.Encloses(box) && !box.Intersects(said)));
    }
}
