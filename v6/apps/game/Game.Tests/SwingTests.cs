using System.Text.Json;
using Godot;
using Misfits.Game.Battle;
using Misfits.Testing;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>Which way round a weapon goes: the twelve swings of docs/design/swing-cases.json, eight of them the long way (D-1103 point 3954).</summary>
public sealed class SwingTests
{
    private sealed record Cases(Case[] cases);
    private sealed record Case(string who, Ends windup, Ends attack, float[] shift, int turn_degrees);
    private sealed record Ends(float[] grip, float[] tip, float[]? mark);

    [Fact]
    public void ASwingGoesTheWayItsMarkSays()
    {
        string file = Path.Combine(TestGame.Folder, "..", "..", "docs", "design", "swing-cases.json");
        Case[] cases = JsonSerializer.Deserialize<Cases>(File.ReadAllText(file))!.cases;
        Assert.Equal(12, cases.Length);
        Assert.All(cases, one =>
        {
            Vector2 shift = At(one.shift);
            Swing swing = Swing.Of(new(At(one.windup.grip), At(one.windup.tip)), new(At(one.attack.grip) + shift, At(one.attack.tip) + shift), one.attack.mark is { } mark ? At(mark) + shift : null);
            Assert.InRange(Mathf.RadToDeg(swing.Turn), one.turn_degrees - 1.5f, one.turn_degrees + 1.5f);
        });
    }

    [Fact]
    public void WithoutAMarkItIsTheShortWayButNeverPastTheFeet()
    {
        Held infront = new(Vector2.Zero, new(10, -5)), up = new(Vector2.Zero, new(3, -10)), behind = new(Vector2.Zero, new(-10, 5)), ahead = new(Vector2.Zero, new(10, 1));
        Assert.True(Math.Abs(Swing.Of(up, infront, null).Turn) < MathF.PI / 2);
        Swing over = Swing.Of(behind, ahead, null);
        Assert.True(over.At(.5f).Tip.Y < 0);
        Assert.Equal(ahead.Tip, over.At(1).Tip.Snapped(new Vector2(.001f, .001f)));
    }

    private static Vector2 At(float[] of) => new(of[0], of[1]);
}
