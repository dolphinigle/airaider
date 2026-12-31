using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What is said as they leave: to the envoy, the shout, one about the quest and one to them.</summary>
internal static class Leaving
{
    public static void Tell(Change change, Walk walk)
    {
        Reading now = change.Now;
        Dice dice = change.Dice("talk as they leave", walk.Quest.Id.Number);
        QuestTalk talk = now.Telling();
        Telling telling = new(now, dice, new(walk.Quest.Id, []));
        Seq<Id<Unit>> squad = walk.Squad.Select(walker => walker.Unit).ToSeq();
        if (walk.Quest.Client is { } client) telling.Say(SaidWhen.ToEnvoy, dice.Pick(squad.Where(unit => now.Unit(unit).Standing == Standing.Merc).ToSeq()), talk.Envoys[client.Country]);
        telling.Say(SaidWhen.Shout, squad[0], talk.Leaving.Shout);
        Id<Unit> first = dice.Pick(squad);
        Key<Moment>[] about = [.. AboutIt(now, talk.Leaving, walk, first).Distinct()];
        telling.Say(SaidWhen.Leaving, first, about.Length == 0 ? talk.Leaving.Plain : dice.Pick(about));
        Answer(telling, talk, dice, squad, first);
        change.Set(QuestState.Talk, telling.Told);
    }

    public static void SpeakFirst(Change change, Walk walk, Id<Unit> unit, Key<Moment> moment)
    {
        Talk before = change.Now.TalkNow();
        Dice dice = change.Dice("talk as they leave", walk.Quest.Id.Number, unit.Number);
        Telling telling = new(change.Now, dice, before with { Lines = before.Lines.Where(line => line.When != SaidWhen.Leaving).ToSeq() });
        telling.Say(SaidWhen.Leaving, unit, moment);
        Answer(telling, change.Now.Telling(), dice, walk.Squad.Select(walker => walker.Unit).ToSeq(), unit);
        change.Set(QuestState.Talk, telling.Told);
    }

    private static void Answer(Telling telling, QuestTalk talk, Dice dice, Seq<Id<Unit>> squad, Id<Unit> first)
    {
        if (squad.Count > 1) telling.Say(SaidWhen.Leaving, dice.Pick(squad.Where(unit => unit != first).ToSeq()), talk.Leaving.Answer);
    }

    /// <summary>All that is worth a word about this quest or about them on it. Nothing: it is a plain job.</summary>
    private static IEnumerable<Key<Moment>> AboutIt(Reading now, LeavingMoments moments, Walk walk, Id<Unit> unit)
    {
        Quest quest = walk.Quest;
        if (quest.Origin == Origin.AtHome) yield return moments.FortAttacked;
        if (moments.ByDifficulty.TryGetValue(quest.Difficulty, out Key<Moment> hard)) yield return hard;
        if (quest.Conditions.Any(one => moments.Strange.Contains(one.What))) yield return moments.StrangeTime;
        if (quest.Mods.Count > 0) yield return moments.ToughFoes;
        if (Danger(now, moments, walk) is { } danger) yield return danger;
        if (quest.Odd is { Skill: { } skill }) yield return skill == now.FightsWith(unit) ? moments.WantsMySkill : moments.WantsAnotherSkill;
        if (quest.Odd is { People: { } people }) yield return people == now.Unit(unit).People ? moments.WantsMyPeople : moments.WantsOthers;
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
