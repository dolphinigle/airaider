using Godot;
using Misfits.Game.Battle;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>Where the painted room and the shadows lie on a quest's stage (D-1103 point 4356).</summary>
public sealed class StageTests
{
    [Theory]
    [InlineData(1672, 941)]
    [InlineData(1774, 887)]
    [InlineData(1536, 1024)]
    public void ARoomKeepsItsShapeAndFillsTheStage(int wide, int high) => Assert.All([Standing.InAFight, new Standing(BattleStage.Centimetre, Squad: null)], stands =>
    {
        Rect2 lies = BattleStage.Lies(new(wide, high), stands);
        Assert.Equal((float)wide / high, lies.Size.X / lies.Size.Y, 3);
        Assert.True(lies.Position.X <= .01f && lies.End.X >= BattleStage.Wide - .01f && lies.Position.Y <= 0);
    });

    [Fact]
    public void AShadowLiesWhereTheBodyTouchesTheGroundAndNowhereElse()
    {
        // Two feet close together, and a claw far before them.
        Vector2[] touches = [new(-400, 0), new(0, -10), new(40, -10)];
        Rect2 lies = Shadow.Around(touches);
        Vector2I size = new((int)MathF.Ceiling(lies.Size.X / Shadow.Coarse), (int)MathF.Ceiling(lies.Size.Y / Shadow.Coarse));
        float[] dark = Shadow.Darkness(touches, lies.Position, size);
        Assert.All(touches, touch => Assert.True(At(touch) > .5f));
        Assert.True(At(new(20, -10)) > .5f);
        Assert.Equal(0, At(new(-200, 0)));
        Assert.All(Enumerable.Range(0, size.X), x => Assert.True(dark[x] < .1f && dark[(size.Y - 1) * size.X + x] < .1f));

        float At(Vector2 on) => dark[(int)((on.Y - lies.Position.Y) / Shadow.Coarse) * size.X + (int)((on.X - lies.Position.X) / Shadow.Coarse)];
    }

    [Fact]
    public void NoNumberIsWrittenOverAnother()
    {
        const float high = 100;
        List<(float Top, float Line)> there = [];
        for (int number = 0; number < 5; number++)
        {
            float line = HitNumbers.Free(420, high, there);
            Assert.DoesNotContain(there, other => other.Top < line && other.Line > line - high);
            Assert.True(line - high >= 100);
            there.Add((line - high, line));
        }
        Assert.Equal(420, there[0].Line);
    }
}
