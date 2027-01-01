using System.Text.Json;
using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Playback;
using Misfits.Game.Sound;
using Misfits.Items;
using Misfits.Modules;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Views;
using Misfits.Week;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>A watched quest: its order, how it goes on, and that everything it asks to be heard is there.</summary>
public sealed class PlaybackTests
{
    private static readonly string Sounds = Path.Combine(TestGame.Folder, "sound");

    [Fact]
    public void EveryStopIsWatchedOnceBetweenLeavingAndHome()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), [new("melee"), new("ranged"), new("magic")]);
        Reading before = game.Copy().Now;
        QuestShow show = before.QuestShow(game.Now, game.Must(new EndWeek()))!;
        Seq<Chapter> chapters = Course.Of(show);
        Assert.IsType<Chapter.Leaving>(chapters[0]);
        Assert.IsType<Chapter.Home>(chapters[^1]);
        Assert.Equal(show.Stops, chapters.OfType<Chapter.At>().Select(chapter => chapter.Stop));
        // The treasure lies behind the last foes, and they lie there too.
        Assert.All(chapters.OfType<Chapter.At>().Where(chapter => chapter.Stop is TreasureStop), chapter => Assert.IsType<FightStop>(chapter.Before));
    }

    [Fact]
    public void WithoutAutoWhatThereIsToReadWaitsForAPress()
    {
        Timeline time = new();
        List<string> seen = [];
        time.Step(1, 3);
        time.At(3, () => seen.Add("read"));
        time.At(4, () => seen.Add("after it"));
        Pace pace = new() { IsAuto = false, Speed = 4 };
        for (int picture = 0; picture < 50; picture++) time.Pass(pace.Of(.1, time));
        Assert.Equal((3, 1), (time.Now, seen.Count));
        Assert.True(time.EndStep());
        for (int picture = 0; picture < 50; picture++) time.Pass(pace.Of(.1, time));
        Assert.Equal(["read", "after it"], seen);
    }

    [Fact]
    public void APressEndsOnlyWhatThereIsToRead()
    {
        Timeline time = new();
        time.Step(5, 8);
        Assert.False(time.EndStep()); // a fight goes on
        time.Pass(6);
        Assert.True(time.EndStep());
        Assert.Equal(8, time.Now);
        Assert.False(time.EndStep());
    }

    [Theory]
    [InlineData(1, .1)]
    [InlineData(4, .4)]
    public void ItRunsAsFastAsThePlayerWants(int speed, double gone)
    {
        Timeline time = new();
        Assert.Equal(gone, new Pace { Speed = speed }.Of(.1, time), 5);
        Assert.Equal(0, new Pace { Speed = speed, IsPaused = true }.Of(.1, time));
    }

    /// <summary>A sound that is missing is found here and not by whoever listens.</summary>
    [Fact]
    public void EverythingThatHappensHasItsSound()
    {
        HashSet<string> recorded = [.. Table<SoundRow>("sounds").Select(row => row.Key)];
        MomentSound[] moments = Table<MomentSound>("moments");
        Assert.DoesNotContain(moments, moment => !recorded.Contains(moment.Sound));
        HashSet<string> known = [.. moments.Select(moment => moment.Key)];

        // Whatever a move can do to somebody, whatever can be found, and every moment the code names.
        string[] asked = [.. typeof(Done).Assembly.GetTypes().Where(type => type.BaseType == typeof(Done)).Select(type => type.Name.ToLowerInvariant()),
            .. new TestGame(GameModules.All()).Now.Defs<Rarity>().Select(rarity => $"loot/{rarity.Key}"),
            .. new[] { "Playback", "Battle" }.SelectMany(folder => Directory.GetFiles(Path.Combine(TestGame.Folder, "..", "apps", "game", folder), "*.cs")).SelectMany(file => Regex.Matches(File.ReadAllText(file), @"\.At\(""([a-z/-]+)""").Select(match => match.Groups[1].Value))];
        Assert.DoesNotContain(asked, moment => !known.Contains(moment));
    }

    [Fact]
    public void EveryBlowHasAnElementsHitAndEverythingThatFliesIsHeard()
    {
        HashSet<string> recorded = [.. Table<SoundRow>("sounds").Select(row => row.Key)];
        BlowSound[] blows = Table<BlowSound>("blows");
        Assert.Equal(recorded.Where(sound => sound.StartsWith("blow/", StringComparison.Ordinal)).Order(), blows.Select(blow => blow.Key).Order());
        foreach (string element in new[] { "fire", "frost", "lightning", "dark", "spirit" })
            Assert.All(blows, blow => Assert.Contains($"element/{element}-{blow.Shape}", recorded));
        Assert.All(Table<FlyingSound>("flying").Select(one => one.Sound).OfType<string>(), sound => Assert.Contains(sound, recorded));
    }

    private static T[] Table<T>(string name) => JsonSerializer.Deserialize<T[]>(File.ReadAllText(Path.Combine(Sounds, name + ".json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
}
