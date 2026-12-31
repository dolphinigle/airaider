using System.Text.Json;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>The names an AI gives to sounds come out as the check of docs/design/sound.md makes of them.</summary>
public sealed class SoundsFromAiTests
{
    private static readonly Lazy<TestGame> Game = new(New);

    /// <summary>One answer of each kind of slip, and what must come of it: made with the check the cast's own sounds went through.</summary>
    public static TheoryData<string> Cases => [.. All.RootElement.EnumerateArray().Select(one => one.GetProperty("case").GetString()!)];

    private static JsonDocument All { get; } = JsonDocument.Parse(File.ReadAllText(Path.Combine(TestGame.Folder, "../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds-cases.json")));

    [Theory]
    [MemberData(nameof(Cases))]
    public void EachAnswerIsStoredAsItShouldBe(string name)
    {
        JsonElement one = All.RootElement.EnumerateArray().Single(one => one.GetProperty("case").GetString() == name);
        TestGame game = Game.Value.Again();
        string fightsAs = one.GetProperty("skill").GetString()!;
        Id<Unit> unit = game.Joined(Standing.Merc);
        game.Do(change => change.Put(UnitState.Attacks, unit, change.Now.AttackOf(unit) with { Class = new(fightsAs.Length == 0 ? "melee" : fightsAs.ToLowerInvariant()), Style = fightsAs.Length == 0 ? null : new("test") }));

        Dictionary<string, Seq<string>> said = Fields(one.GetProperty("answer"));
        Dictionary<string, Seq<string>?> good = SoundsFromAi.Form(Enum.GetValues<Figure>()).ToDictionary(field => field.Name, field => field.Checked(said[field.Name]));
        OwnSounds sounds = SoundsFromAi.Read(game.Now, unit, field => good[field], Enum.GetValues<Figure>(), areNew: true);
        Assert.Equal(Fields(one.GetProperty("stored")).OrderBy(field => field.Key), Told(game.Now, sounds).OrderBy(field => field.Key));
    }

    [Fact]
    public void WhatIsMissingIsSilentForNewPosesAndStaysForAChangedOne()
    {
        TestGame game = Game.Value.Again();
        Id<Unit> unit = game.Joined(Standing.Merc);
        OwnSounds fresh = SoundsFromAi.Read(game.Now, unit, _ => null, Enum.GetValues<Figure>(), areNew: true);
        Assert.Equal((new WorkSounds(null, Loudness.Normal, null), new LeisureSound(null)), (fresh.Work, fresh.Leisure));
        Assert.NotNull(fresh.Attack);
        Assert.Equal(new(), SoundsFromAi.Read(game.Now, unit, _ => null, Enum.GetValues<Figure>(), areNew: false));
    }

    private static Dictionary<string, Seq<string>> Fields(JsonElement sounds)
    {
        JsonElement attack = sounds.GetProperty("attack");
        return new()
        {
            ["attack start"] = Texts(attack.GetProperty("start")),
            ["attack blow"] = Texts(attack.GetProperty("blow")),
            ["attack touches"] = Texts(attack.GetProperty("touches")),
            ["attack along"] = Texts(attack.GetProperty("along")),
            ["attack loud"] = Texts(attack.GetProperty("loud")),
            ["work"] = Texts(sounds.GetProperty("work")),
            ["work loud"] = Texts(sounds.GetProperty("work loud")),
            ["work beside"] = Texts(sounds.GetProperty("work beside")),
            ["leisure"] = Texts(sounds.GetProperty("leisure")),
        };
    }

    private static Seq<string> Texts(JsonElement field) => field.ValueKind == JsonValueKind.Array ? field.EnumerateArray().Select(one => one.GetString()!).ToSeq() : [field.GetString()!];

    /// <summary>In the form of the cases.</summary>
    private static Dictionary<string, Seq<string>> Told(Reading reading, OwnSounds sounds)
    {
        return new()
        {
            ["attack start"] = [Name(sounds.Attack!.Start)],
            ["attack blow"] = [Name(sounds.Attack.Blow)],
            ["attack touches"] = [Name(sounds.Attack.Touches)],
            ["attack along"] = sounds.Attack.Along.Select(sound => Name(sound)).ToSeq(),
            ["attack loud"] = [Loud(sounds.Attack.Loud)],
            ["work"] = [Name(sounds.Work!.Work)],
            ["work loud"] = [sounds.Work.Work is null ? "" : Loud(sounds.Work.Loud)],
            ["work beside"] = [Name(sounds.Work.Beside)],
            ["leisure"] = [Name(sounds.Leisure!.Sound)],
        };

        string Name(Key<FigureSound>? sound) => sound is { } heard ? reading.Def(heard).Called : "";
        static string Loud(Loudness loud) => loud.ToString().ToLowerInvariant();
    }
}
