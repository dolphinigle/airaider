using System.Text.Json;
using Godot;
using Misfits.Game.Battle;
using Misfits.Media;
using Misfits.Testing;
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
        Shadow.Touch[] touches = [new(new(-400, 0), 1), new(new(0, -10), 1), new(new(40, -10), 1)];
        Rect2 lies = Shadow.Around(touches);
        Vector2I size = new((int)MathF.Ceiling(lies.Size.X / Shadow.Coarse), (int)MathF.Ceiling(lies.Size.Y / Shadow.Coarse));
        float[] dark = Shadow.Darkness(touches, lies.Position, size);
        Assert.All(touches, touch => Assert.True(At(touch.At) > .5f));
        Assert.True(At(new(20, -10)) > .5f);
        Assert.Equal(0, At(new(-200, 0)));
        Assert.All(Enumerable.Range(0, size.X), x => Assert.True(dark[x] < .1f && dark[(size.Y - 1) * size.X + x] < .1f));

        float At(Vector2 on) => dark[(int)((on.Y - lies.Position.Y) / Shadow.Coarse) * size.X + (int)((on.X - lies.Position.X) / Shadow.Coarse)];
    }

    /// <summary>A loincloth between two feet and a blade held out on one side; the other foot stands a little further away.</summary>
    [Fact]
    public void NoShadowFloatsInTheAir()
    {
        Shadow.Touch[] touches = [.. Shadow.OnGround([new(-90, -200), new(-40, 0), new(0, -60), new(40, -4), new(80, -12)])];
        Assert.Equal([0, 0, -2, -4, -12], touches.Select(touch => MathF.Round(touch.At.Y)));
        Assert.Equal([0, 1, 1, 1], new[] { touches[0], touches[1], touches[3], touches[4] }.Select(touch => touch.Strong));
        Assert.InRange(touches[2].Strong, .1f, .4f);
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

    /// <summary>Every kind of enemy has a woodcut for its boss's life, and it covers nobody's head: of people, and of a boss as high as the stage.</summary>
    [Fact]
    public void ABossesBarCoversNobody()
    {
        LooseFiles files = new(SetTable.Read(Path.Combine(TestGame.Folder, "..", "tools", "media", "sets.json")));
        Assert.SkipUnless(files.Find("quest-ui/boss/bars") is not null, "The pictures aren't on this PC.");
        Dictionary<string, BossFrame> frames = JsonSerializer.Deserialize<Dictionary<string, BossFrame>>(files.Find("quest-ui/boss/bars")!.Read(), JsonSerializerOptions.Web)!;
        using JsonDocument kinds = JsonDocument.Parse(File.ReadAllText(Path.Combine(TestGame.Folder, "fight", "enemy-kinds.json")));
        Assert.Equal(kinds.RootElement.EnumerateArray().Select(kind => kind.GetProperty("key").GetString()!).Order(), frames.Keys.Order());
        Assert.Equal([], frames.Keys.Where(kind => files.Find($"quest-ui/boss/{kind}") is null));
        Rect2 page = new(0, 0, BattleStage.Wide, BattleStage.High);
        foreach (float boss in new[] { 240f, 690f })
        {
            Rect2[] heads = [.. new[] { 190f, 360, 530 }.Select(at => Head(at, 455)), Head(1450, boss)];
            Assert.All(frames, frame => Assert.True(frame.Value.PlaceIn(heads) is var lies && page.Encloses(lies) && !heads.Any(head => head.Intersects(lies)), frame.Key));
        }

        static Rect2 Head(float at, float tall) => new(at - 75, BattleStage.Floor - tall, 150, tall);
    }

    /// <summary>A hit, a strong one and a critical one are told apart at a glance: each is a good step above the one before it.</summary>
    [Fact]
    public void AHarderBlowShowsMore()
    {
        float[] steps = [Of(Fight.Force.Small), Of(Fight.Force.Medium), Of(Fight.Force.Big), Of(Fight.Force.Big, isCritical: true)];
        Assert.All(steps.Zip(steps.Skip(1)), pair => Assert.True(pair.Second > pair.First * 1.3f, $"{pair}"));
        Assert.True(Of(Fight.Force.Small, isCritical: true) > Of(Fight.Force.Medium) && Of(Fight.Force.Big, match: Fight.Match.Resisted) < Of(Fight.Force.Medium));

        static float Of(Fight.Force force, bool isCritical = false, Fight.Match match = Fight.Match.Usual) =>
            Battle.Impact.Of(new(default, default, default, default, match, default, IsKill: false, force), isCritical);
    }

    /// <summary>A bow shoots arrows, whatever they carry; cold that is thrown or cast is ice.</summary>
    [Theory]
    [InlineData("throw", "arrow", "Frost", "shards")]
    [InlineData("cast", "stone", "Frost", "shards")]
    [InlineData("shoot", "arrow", "Frost", "arrow")]
    [InlineData("throw", "arrow", "Physical", "arrow")]
    [InlineData("cast", "arrow", "Fire", "ball")]
    [InlineData("cast", "spear", "Fire", "spear")]
    public void WhatFliesFollowsHowItIsMade(string way, string what, string element, string flies) =>
        Assert.Equal(flies, new Battle.Sheet.Blow(way, new(what, 1, null, null), null).With(Battle.Element.Of(element.ToLowerInvariant())).Flies!.What);
}
