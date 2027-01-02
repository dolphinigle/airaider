using System.Diagnostics;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What is said before and after each room, worked out once it is known how the quest went. Nobody who speaks before a room knows it.</summary>
internal static class OnTheRoad
{
    private const int MostAfterARoom = 2;

    /// <param name="Speakers">Any of them can say it.</param>
    /// <param name="About">The other person of the moment.</param>
    private sealed record CouldSay(Key<Moment> Moment, Seq<Id<Unit>> Speakers, Id<Unit>? About = null);

    public static void Tell(Reading now, Telling telling, Dice dice, Walk walk)
    {
        QuestTalk talk = now.Telling();
        for (int room = 0; room < walk.Rooms; room++)
        {
            if (walk.Quest.Rooms[room] is TreasureRoom) continue;
            bool speaks = walk.Quest.Rooms[room] is CheckRoom or FightRoom { IsLast: true } || dice.Chance(talk.SpeakBefore);
            if (speaks) Before(now, telling, dice, walk, room);
            if (speaks || walk.Fights.Any(fight => fight.Room == room && fight.Squad.Any(one => one.Fell is not null || one.Item == ItemWas.UsedUp))) After(now, telling, dice, walk, room);
        }
    }

    private static void Before(Reading now, Telling telling, Dice dice, Walk walk, int room)
    {
        switch (walk.Quest.Rooms[room])
        {
            case CheckRoom curio:
                OnTheWayMoments moments = now.Telling().OnTheWay;
                Tried tries = walk.Checks.First(check => check.Room == room);
                Key<Moment> toIt = now.CurioAt(walk.Quest, curio) is { Is: CurioIs.Person } ? moments.ToPerson : moments.ToThing, ofTheSkill = Talks.Trying(tries.Skill, tries.Chance >= now.Telling().Sure ? CheckWord.Likely : CheckWord.Risky);
                // It is as likely about what stands there as about what they are going to do.
                telling.Say(SaidWhen.BeforeRoom, tries.By, dice.Below(2) == 0 ? toIt : ofTheSkill, room: room);
                break;
            case FightRoom fight:
                Key<Moment> foes = Talks.Facing(now.EnemyOf(walk.Quest), fight.IsLast);
                // As they get there, it is as likely about where they are.
                bool isAboutPlace = room == 0 && !fight.IsLast && walk.Quest.Origin != Origin.AtHome && dice.Below(2) == 0;
                telling.Say(SaidWhen.BeforeRoom, walk.Squad[0].Unit, isAboutPlace ? now.Def(now.Def(walk.Quest.Place).Kind).Arriving : foes, room: room);
                break;
            default: throw new UnreachableException();
        }
    }

    private static void After(Reading now, Telling telling, Dice dice, Walk walk, int room)
    {
        QuestTalk talk = now.Telling();
        List<Id<Unit>> spoken = [];
        foreach (CouldSay one in walk.Fights.FirstOrDefault(fight => fight.Room == room) is { } fight ? OfFight(talk, fight) : OfCheck(now, talk.OnTheWay, walk, walk.Checks.First(check => check.Room == room)))
        {
            if (spoken.Count == MostAfterARoom) return;
            Id<Unit>[] speakers = [.. one.Speakers.Where(unit => !spoken.Contains(unit))];
            if (speakers.Length == 0) continue;
            Id<Unit> by = dice.Pick(speakers);
            telling.Say(SaidWhen.AfterRoom, by, one.Moment, one.About, room);
            spoken.Add(by);
        }
    }

    /// <summary>What is worth most first.</summary>
    private static IEnumerable<CouldSay> OfFight(QuestTalk talk, FightSummary fight)
    {
        OnTheWayMoments moments = talk.OnTheWay;
        Seq<Id<Unit>> all = fight.Squad.Select(one => one.Unit).ToSeq(), fallen = fight.Squad.Where(one => one.Fell is not null).OrderBy(one => one.Fell).Select(one => one.Unit).ToSeq();
        if (fight.Outcome != Outcome.Won)
        {
            if (fallen.Count > 0) yield return new(moments.Hurt, fallen);
            yield return new(moments.Ran, all);
            yield break;
        }
        if (fallen.Count > 0) yield return new(moments.SomebodyFell, Others(fallen[0]), fallen[0]);
        if (fight.OnBoss is { } boss) yield return new(moments.FelledBoss, [boss.Unit]);
        if (fight.Great is { } great) yield return new(talk.Of(great.Feat).Moment, great switch { { For: { } helped } => [helped], { Feat: Feat.FelledMany } => Others(great.By), _ => [great.By] }, great.For is null && great.Feat != Feat.FelledMany ? null : great.By);
        if (fight.WithItem(ItemWas.UsedUp) is { Count: > 0 } usedUp) yield return new(moments.PackedHelped, usedUp);
        if (fight.Closest is { } closest && closest.Left < talk.Close && fight.Great?.Feat != Feat.BarelyStands) yield return new(moments.Close, [closest.Unit]);
        if (fight.DidMost is { } most && (fallen.Count == 0 || most.Dealt * 2 >= fight.Dealt)) yield return new(moments.DidMost, Others(most.Unit), most.Unit);
        if (fallen.Count > 0) yield return new(moments.Hurt, fallen);
        if (fight.WithItem(ItemWas.Used) is { Count: > 0 } used) yield return new(moments.PackedHelped, used);
        if (fight.Squad.All(one => one.Left >= talk.Unhurt)) yield return new(moments.Unhurt, all);
        else if (fight.WasLong) yield return new(moments.Long, all);
        else if (fight.Length <= talk.Quick) yield return new(moments.Quick, all);
        else yield return new(moments.Won, all);

        Seq<Id<Unit>> Others(Id<Unit> unit) => all.Where(other => other != unit).ToSeq();
    }

    private static IEnumerable<CouldSay> OfCheck(Reading now, OnTheWayMoments moments, Walk walk, Tried tried)
    {
        if (!tried.IsPassed && walk.Quest.Rooms[tried.Room] is HazardRoom { Hazard: Holds.Wound }) yield return new(moments.Hurt, [tried.By]);
        yield return new(Talks.Trying(tried.Skill, tried.IsPassed ? CheckWord.Worked : CheckWord.Failed), [tried.By]);
        if (tried.IsPassed && walk.Squad.Where(walker => walker.Item is { } item && now.Def(item).Does.OfType<HelpsAtChecks>().Any()).Select(walker => walker.Unit).ToSeq() is { Count: > 0 } packed) yield return new(moments.PackedHelped, packed);
    }
}
