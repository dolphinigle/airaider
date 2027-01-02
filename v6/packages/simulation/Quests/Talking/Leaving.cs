using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What is said as they leave: an answer to the envoy, and what they think of the quest (D-1103 point 4596). And what one of them could shout as the player sends them (D-1103 points 4339, 4348), which is only heard.</summary>
internal static class Leaving
{
    public static void Tell(Change change, Walk walk)
    {
        Reading now = change.Now;
        Dice dice = change.Dice("talk as they leave", walk.Quest.Id.Number);
        Telling telling = new(now, dice, new(walk.Quest.Id, []));
        Seq<Id<Unit>> squad = walk.Squad.Select(walker => walker.Unit).ToSeq();
        Id<Unit>? answers = null;
        if (walk.Quest.Client is { } client)
        {
            answers = dice.Pick(squad.Where(unit => now.Unit(unit).Standing == Standing.Merc).ToSeq());
            telling.Say(SaidWhen.ToEnvoy, answers.Value, now.Telling().Envoys[client]);
        }
        HashSet<Key<Moment>> said = [];
        // Whoever has just answered the envoy comes last.
        foreach (Id<Unit> unit in dice.Shuffle(squad).OrderBy(unit => unit == answers))
        {
            Key<Moment>[] about = OfTheQuest(now, walk, unit);
            Key<Moment>[] other = [.. about.Where(moment => !said.Contains(moment))];
            Key<Moment> says = dice.Pick(other.Length > 0 ? other : about);
            said.Add(says);
            telling.Say(SaidWhen.AsItStarts, unit, says);
        }
        change.Set(QuestState.Talk, telling.Told);
    }

    /// <summary>A plain shout, a word about the quest or about them on it, or one about the land it lies in.</summary>
    public static Seq<Key<Moment>> Shouts(Reading now, Walk walk, Id<Unit> unit)
    {
        Key<Moment>[] land = now.Def(walk.Quest.Place).Land is { } lies ? [AboutLand(now.Def(lies).Kind)] : [];
        return [now.Telling().Leaving.Shout, .. OfTheQuest(now, walk, unit), .. land];
    }

    /// <summary>What this one could say about it. It is never empty: else it is a plain job.</summary>
    private static Key<Moment>[] OfTheQuest(Reading now, Walk walk, Id<Unit> unit)
    {
        LeavingMoments moments = now.Telling().Leaving;
        Key<Moment>[] about = [.. AboutIt(now, moments, walk, unit).Distinct()];
        return about.Length == 0 ? [moments.Plain] : about;
    }

    /// <summary>Every moment that is called after something a quest can have.</summary>
    public static IEnumerable<Key<Moment>> CalledAfterIt(Reading now) =>
    [
        .. now.Defs<QuestCondition>().Select(one => AboutMod(one.Key.Name)), .. now.Defs<FoeMod>().Where(IsWorthAWord).Select(mod => AboutMod(mod.Key.Name)),
        .. now.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => AboutOdd(skill.Key.Name)), .. now.Defs<People>().Select(people => AboutOdd(people.Key.Name)),
        .. now.Defs<LandKind>().Select(kind => AboutLand(kind.Key)),
    ];

    private static Key<Moment> AboutMod(string mod) => new("leave/mod/" + mod);
    private static Key<Moment> AboutOdd(string wanted) => new("leave/odd/" + wanted);
    private static Key<Moment> AboutLand(Key<LandKind> kind) => new("leave/land/" + kind);
    private static bool IsWorthAWord(FoeMod mod) => mod.Group != FoeModGroup.Easier;

    /// <summary>All that is worth a word about this quest or about them on it. Nothing: it is a plain job.</summary>
    private static IEnumerable<Key<Moment>> AboutIt(Reading now, LeavingMoments moments, Walk walk, Id<Unit> unit)
    {
        Quest quest = walk.Quest;
        if (quest.Origin == Origin.AtHome) yield return moments.FortAttacked;
        if (moments.ByDifficulty.TryGetValue(quest.Difficulty, out Key<Moment> hard)) yield return hard;
        if (quest.Conditions.Any(one => moments.Strange.Contains(one.What))) yield return moments.StrangeTime;
        foreach (Key<Moment> lies in quest.Conditions.Select(one => AboutMod(one.What.Name))) yield return lies;
        foreach (Key<FoeMod> mod in quest.Mods.Where(mod => IsWorthAWord(now.Def(mod))))
        {
            yield return moments.ToughFoes;
            yield return AboutMod(mod.Name);
        }
        if (Danger(now, moments, walk) is { } danger) yield return danger;
        if (quest.Odd is { Skill: { } skill })
        {
            yield return skill == now.FightsWith(unit) ? moments.WantsMySkill : moments.WantsAnotherSkill;
            yield return AboutOdd(skill.Name);
        }
        if (quest.Odd is { People: { } people })
        {
            yield return people == now.Unit(unit).People ? moments.WantsMyPeople : moments.WantsOthers;
            yield return AboutOdd(people.Name);
        }
        Attack attack = now.AttackOf(unit);
        if (attack.IsImprovised) yield return moments.NoFighter;
        if (walk.Squad.First(walker => walker.Unit == unit) is { Item: not null }) yield return moments.Packed;
        int place = walk.Squad.Index().First(one => one.Item.Unit == unit).Index;
        if (walk.Squad.Count > 1 && now.The<FightNumbers>().Places.GetValueOrDefault(attack.Class) is { } places && places[place] < Share.None) yield return moments.WrongPlace;
        Seq<Sign> signs = now.SignsOf(unit, now.EnemyOf(quest), quest.Mods, walk.PackOf());
        if (signs.Count > 0 && signs.All(sign => sign.IsGood)) yield return moments.SuitsMe;
        if (signs.Count > 0 && signs.All(sign => !sign.IsGood)) yield return moments.WorriesMe;
    }

    /// <summary>By walking it once or twice without luck, as the chance on the card does.</summary>
    private static Key<Moment>? Danger(Reading now, LeavingMoments moments, Walk walk)
    {
        TryingNumbers trying = now.The<QuestNumbers>().Trying;
        Attempt attempt = new(now, walk.Quest, walk.Squad.Select(walker => new Goer(walker.Unit, walker.Item)).ToSeq());
        if (attempt.OnAverage(Share.All).FellIn is not null) return attempt.OnAverage(trying.Hopeless).FellIn is null ? moments.LikelyHurt : moments.SurelyHurt;
        return attempt.OnAverage(trying.Safe).FellIn is null ? null : moments.CouldBeHurt;
    }
}
