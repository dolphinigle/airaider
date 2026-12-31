using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What each of them says once they are home: no two about the same, one at most about the pay, and nobody praises their own fighting.</summary>
internal static class Homecoming
{
    /// <param name="IsPay">One of them is enough.</param>
    private sealed record Topic(Key<Moment>? OfThemselves, Key<Moment>? OfOther, Id<Unit>? About, bool IsPay = false)
    {
        public Key<Moment>? SaidBy(Id<Unit> unit) => About is null || About == unit ? OfThemselves : OfOther;
    }

    public static void Tell(Reading now, Telling telling, Dice dice, Walk walk)
    {
        HomeMoments moments = now.Telling().Home;
        Seq<Id<Unit>> hurt = Hurt(walk);
        Topic end = new(walk.End switch
        {
            WalkEnd.Won => hurt.Count > 0 ? moments.Costly : moments.Good,
            WalkEnd.Stalled => moments.TurnedBack,
            _ => moments.Lost,
        }, null, null);
        List<Topic> topics = [.. AboutFights(now.Telling(), walk, hurt), .. AboutChecks(moments, walk), .. AboutFinds(moments, walk), end];
        foreach (Walker walker in walk.Squad)
        {
            Topic? packed = walker.Item is { } item ? new(AboutItem(now, moments, walk, walker.Unit, item, hurt), null, walker.Unit) : null;
            Topic[] could = [.. topics.Append(packed).OfType<Topic>().Where(topic => topic.SaidBy(walker.Unit) is not null)];
            // With nothing left, once more how it ended.
            Topic said = could.Length == 0 ? end : dice.Pick(could);
            telling.Say(SaidWhen.Home, walker.Unit, said.SaidBy(walker.Unit)!.Value, said.About == walker.Unit ? null : said.About);
            topics.RemoveAll(topic => topic == said || (said.IsPay && topic.IsPay));
        }
    }

    private static Seq<Id<Unit>> Hurt(Walk walk) => walk.Fights.SelectMany(fight => fight.Squad.Where(one => one.Fell is not null).Select(one => one.Unit))
        .Concat(walk.Checks.Where(check => !check.IsPassed && walk.Quest.Rooms[check.Room] is HazardRoom { Hazard: Holds.Wound }).Select(check => check.By)).Distinct().ToSeq();

    private static IEnumerable<Topic> AboutFights(QuestTalk talk, Walk walk, Seq<Id<Unit>> hurt)
    {
        HomeMoments moments = talk.Home;
        if (walk.Fights.FirstOrDefault(fight => fight.IsLast) is { } last)
        {
            bool wasHard = last.Squad.Any(one => one.Fell is not null || one.Left < talk.Close);
            if (last.Outcome != Outcome.Won) yield return new(moments.BeatenByBoss, null, null);
            else if (last.OnBoss is { } boss) yield return wasHard ? new(moments.HardBoss, moments.HardBossOther, boss.Unit) : new(moments.EasyBoss, moments.EasyBossOther, boss.Unit);
        }
        Id<Unit>? most = Most(walk, one => one.Dealt), front = Most(walk, one => one.Taken);
        if (most is not null) yield return new(null, moments.DidMostOther, most);
        if (front is not null && front != most) yield return new(null, moments.TookBlowsOther, front);
        foreach (Id<Unit> unit in hurt.AsEnumerable()) yield return new(moments.Hurt, moments.HurtOther, unit);
        foreach (Id<Unit> unit in walk.Fights.Select(fight => fight.Closest).OfType<InFight>().Where(one => one.Left < talk.Close && !hurt.Contains(one.Unit)).Select(one => one.Unit).Distinct())
            yield return new(moments.NearlyDied, moments.NearlyDiedOther, unit);
        foreach (Id<Unit> unit in walk.Fights.Select(fight => fight.Great).OfType<GreatMoment>().Where(great => !great.IsSuffered).Select(great => great.By).Distinct()) yield return new(null, moments.GreatOther, unit);
    }

    /// <summary>Who did or took the most in most of the fights; alone, nobody.</summary>
    private static Id<Unit>? Most(Walk walk, Func<InFight, Amount> what) => walk.Squad.Count == 1 ? null
        : walk.Fights.Select(fight => fight.Squad.MaxBy(what)!).Where(one => what(one) > Amount.Zero).CountBy(one => one.Unit).OrderByDescending(one => one.Value).Select(one => (Id<Unit>?)one.Key).FirstOrDefault();

    private static IEnumerable<Topic> AboutChecks(HomeMoments moments, Walk walk) => walk.Checks.DistinctBy(check => (check.By, check.IsPassed))
        .Select(check => check.IsPassed ? new Topic(moments.Passed, moments.PassedOther, check.By) : new(moments.Failed, moments.FailedOther, check.By));

    private static IEnumerable<Topic> AboutFinds(HomeMoments moments, Walk walk)
    {
        yield return new(walk.IsWon ? moments.AllPay : walk.Gold > Amount.Zero ? moments.PartPay : moments.NoPay, null, null, IsPay: true);
        if (walk.Loot.Count > 0) yield return new(moments.Found, null, null);
    }

    /// <summary>Whatever guards from harm didn't help whoever was hurt. Whatever is worn or carried all the way was worth it if there was a use for it.</summary>
    private static Key<Moment> AboutItem(Reading now, HomeMoments moments, Walk walk, Id<Unit> unit, Key<BattleItem> item, Seq<Id<Unit>> hurt)
    {
        Seq<BattlePart> does = now.Def(item).Does;
        if (hurt.Contains(unit) && does.Any(part => part is StandsUpOnce || (part is Raises raises && raises.Bonuses.Any(bonus => bonus.Stat == UnitsModule.Hp.Name)))) return moments.PackedYetHurt;
        bool wasOfUse = walk.Fights.Any(fight => fight.Squad.Any(one => one.Unit == unit && one.Item != ItemWas.Idle))
            || (does.Any(part => part is Raises) && walk.Fights.Count > 0) || (does.Any(part => part is HelpsAtChecks) && walk.Checks.Any(check => check.IsPassed));
        return wasOfUse ? moments.PackedWorth : moments.PackedIdle;
    }
}
