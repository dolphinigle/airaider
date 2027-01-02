using System.Text.Json;
using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Playback;
using Misfits.Game.Sound;
using Misfits.Items;
using Misfits.Modules;
using Misfits.Quests;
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
    public void EveryStopIsWatchedOnceAndThenHome()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), [new("melee"), new("ranged"), new("magic")]);
        Reading before = game.Copy().Now;
        QuestShow show = before.QuestShow(game.Now, game.Must(new EndWeek()))!;
        Seq<Chapter> chapters = Course.Of(show);
        Assert.IsType<Chapter.Home>(chapters[^1]);
        Assert.Equal(show.Stops.Where(stop => stop is not TreasureStop), chapters.OfType<Chapter.At>().Select(chapter => chapter.Stop));
        // The treasure stands behind the last foes, in their room.
        Chapter.At last = Assert.Single(chapters.OfType<Chapter.At>(), chapter => chapter.Behind is not null);
        Assert.IsType<FightStop>(last.Stop);
        Assert.Equal(show.Stops[^1], last.Behind);
    }

    /// <summary>What stands in the strip is counted blow by blow as it is seen, and at the next door it must be what the quest says.</summary>
    [Theory]
    [InlineData("the-captured-fort")]
    public void TheStripCountsAsTheQuestDoes(string place)
    {
        TestGame game = FullFort.LeavingFor(new(place), [new("melee"), new("ranged"), new("magic")]);
        Reading before = game.Copy().Now;
        QuestShow show = before.QuestShow(game.Now, game.Must(new EndWeek()))!;
        List<Midway> asked = [];
        Tally tally = new(show, now =>
        {
            asked.Add(now);
            return null;
        });
        foreach (StopView stop in show.Stops.AsEnumerable())
        {
            tally.Begins(stop.Number);
            Assert.Equal(stop.Hp, tally.Squad.Select(one => one.Hp));
            if (stop is not FightStop fight) continue;
            Vitals vitals = new(fight.Record);
            foreach (Blow blow in fight.Record.Blows)
                for (int number = 0; number < Math.Max(1, blow switch { Acted acted => acted.Struck.Count, BombThrown bomb => bomb.Struck.Count, _ => 1 }); number++)
                {
                    Shown shown = new(ShownPart.Lands, blow, number);
                    vitals.Take(shown);
                    tally.Take(shown, vitals);
                }
            tally.Finds(fight.Gold);
            tally.Ask();
            Assert.Equal(fight.Record.Squad.Select(one => (one.Hp, one.IsDown, one.Dealt)), tally.Squad.Select(one => (one.Hp, one.IsDown, one.Dealt - Before(one, fight.Number))));
            (int[] struck, Amount gold) = ([.. tally.Squad.Select(one => one.Struck)], tally.Gold);
            tally.Begins(stop.Number + 1);
            Assert.Equal((gold, tally.Squad.Select(one => one.Struck).ToSeq()), (tally.Gold, struck.ToSeq()));
        }
        Assert.Contains(asked, now => now.FoesLeft is not null);

        Amount Before(Counted one, int stop) => show.Walks[stop].Fights.SelectMany(fight => fight.Squad).Where(fought => fought.Unit == show.Squad[IndexOf(one)].Unit).Aggregate(Amount.Zero, (sum, fought) => sum + fought.Dealt);
        int IndexOf(Counted one) => tally.Squad.Index().First(each => ReferenceEquals(each.Item, one)).Index;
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

    /// <summary>A fight goes slower, and 2x and 4x are its double and fourfold (D-1103 point 4597).</summary>
    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(4)]
    public void AFightGoesSlowerAtEverySpeed(int speed) => Assert.Equal(.1 * Director.Goes * speed, new Pace { Speed = speed }.Of(.1, new Timeline(), Director.Goes), 5);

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

    [Fact]
    public void WhoeverTriesASkillIsHeard()
    {
        HashSet<string> recorded = [.. Table<SoundRow>("sounds").Select(row => row.Key)];
        CheckSound[] checks = Table<CheckSound>("checks");
        Assert.All(checks.SelectMany(check => check.Ready.Concat(check.Strokes)), sound => Assert.Contains(sound, recorded));
        Assert.All(checks, check => Assert.InRange(check.Shakes, 0, 1));
        string[] skills = [.. new TestGame(GameModules.All()).Now.Defs<Misfits.Units.Skill>().Select(skill => skill.Key.Name)];
        Assert.DoesNotContain(skills, skill => checks.All(check => check.Key != skill));
    }

    private static T[] Table<T>(string name) => JsonSerializer.Deserialize<T[]>(File.ReadAllText(Path.Combine(Sounds, name + ".json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
}
