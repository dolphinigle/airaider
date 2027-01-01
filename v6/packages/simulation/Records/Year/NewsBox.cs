using Misfits.Captives;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What one person had of a week that is no story of its own, in the order in which the boxes stand.</summary>
public enum BoxKind { Injured, Healed, LevelUp, StarUp, Learned, LentOut, MadeThrall, GoodsSold }

/// <summary>A box at the foot of a week in the chronicle: a word, and so many faces with one fact under each.</summary>
/// <param name="More">So many more there were than there is room for.</param>
public sealed record NewsBox(BoxKind Kind, Seq<InNewsBox> Who, int More);

/// <summary>One fact: stars, a skill with its level or stars, or gold.</summary>
public sealed record InNewsBox
{
    /// <summary>None: it is about things.</summary>
    public Id<Unit>? Unit { get; init; }
    public Key<Skill>? Skill { get; init; }
    public int? Level { get; init; }
    public Star? Star { get; init; }
    public Amount? Gold { get; init; }
}

internal static class NewsBoxes
{
    /// <summary>A new kind is a new line here.</summary>
    /// <param name="Fact">Small news of it is a story: then it is in no box.</param>
    private sealed record Row(BoxKind Kind, string? Fact, Func<Reading, int, IEnumerable<InNewsBox>> Who);

    private static readonly Row[] Rows =
    [
        new(BoxKind.Injured, nameof(Wounded), (reading, week) => Had(reading, week, Happening.Wounded)),
        new(BoxKind.Healed, nameof(Units.Healed), (reading, week) => Had(reading, week, Happening.Healed)),
        new(BoxKind.LevelUp, nameof(LevelRose), (reading, week) => reading.InBrief(week)!.Levels.Select(reached => new InNewsBox { Unit = reached.Unit, Skill = reached.Skill, Level = reached.Level })),
        new(BoxKind.StarUp, nameof(StarChanged), (reading, week) => Had(reading, week, Happening.StarGained)),
        new(BoxKind.Learned, nameof(SkillAdded), (reading, week) => Had(reading, week, Happening.SkillLearned)),
        new(BoxKind.LentOut, nameof(Trade.SideQuestDone), (reading, week) => reading.InBrief(week)!.LentOut.Select(lent => new InNewsBox { Unit = lent.Unit, Gold = lent.Gold })),
        new(BoxKind.MadeThrall, nameof(Converted), (reading, week) => Had(reading, week, Happening.MadeThrall).Select(one => one with { Skill = reading.SkillsOf(one.Unit!.Value).MaxBy(skill => skill.Value.Level).Key })),
        new(BoxKind.GoodsSold, null, (reading, week) => reading.InBrief(week)!.GoldForGoods is { } gold && gold > Amount.Zero ? [new InNewsBox { Gold = gold }] : []),
    ];

    public static Seq<NewsBox> Of(Reading reading, int week)
    {
        int most = reading.The<RecordNumbers>().MostInABox;
        return Rows.Select(row => (row.Kind, Who: row.Who(reading, week).Where(one => !IsAStory(reading, week, row.Fact, one.Unit)).ToArray())).Where(box => box.Who.Length > 0)
            // One more than there is room for would only make place for "+1".
            .Select(box => box.Who.Length <= most ? new NewsBox(box.Kind, box.Who.ToSeq(), 0) : new(box.Kind, box.Who.Take(most - 1).ToSeq(), box.Who.Length - most + 1)).ToSeq();
    }

    private static IEnumerable<InNewsBox> Had(Reading reading, int week, Happening what) =>
        from memory in reading.HappenedIn(week)
        where reading.Def(memory.Kind).What == what
        let skill = memory.About as AboutSkill
        select new InNewsBox { Unit = memory.People[0].Unit, Skill = skill?.Skill, Star = (memory.About as AboutWound)?.Star ?? skill?.Star };

    /// <summary>The paper after that week tells of it.</summary>
    private static bool IsAStory(Reading reading, int week, string? fact, Id<Unit>? who) =>
        fact is not null && (reading.PaperOf(week + 1)?.News ?? []).Any(news => news.A == who && reading.Def(news.News).After.AwaitedFacts().Contains(fact));
}
