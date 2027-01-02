using System.Globalization;
using Misfits.Asks;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Quests;

/// <param name="Unit">So their lines and deeds name them.</param>
public sealed record WalkerTold(Id<Unit> Unit, Described Who, Key<BattleItem>? Item);

/// <summary>"Wife of Dagg", of Bera.</summary>
public sealed record TieTold(Id<Unit> Unit, Line What);

/// <summary>A room as the AI is told of it: what waited there, and what came of it.</summary>
/// <param name="Room">Its number, from 0.</param>
public sealed record RoomTold(int Room, RoomAt Where)
{
    public FightTold? Fight { get; init; }
    public CheckTold? Check { get; init; }
}

/// <param name="Foes">In their order, front to back.</param>
/// <param name="Fallen">In the order in which they fell.</param>
public sealed record FightTold(Seq<FoeTold> Foes, bool IsLast, Outcome Outcome, Seq<Id<Unit>> Fallen, Id<Unit>? FelledBoss, GreatMoment? Great, bool WasLong);

public sealed record FoeTold(Key<FoeClass> Class, Rank Rank, Key<Enemy>? Drawn);

/// <param name="Curio">The key of the curio, or of the other one who stands there.</param>
/// <param name="Prize">None: something can happen to them there.</param>
/// <param name="Chance">How sure they could be of it.</param>
public sealed record CheckTold(string Curio, Key<Skill> Skill, Finds.Loot? Prize, Holds? Hazard, Id<Unit> By, Share Chance, bool IsPassed);

/// <summary>Who says something, when, and about what.</summary>
/// <param name="Field">What it is called in the answer.</param>
/// <param name="Line">Its number in the talk, from 0.</param>
public sealed record ToSay(string Field, int Line, SaidWhen When, int? Room, Id<Unit> By, Key<Moment> About, Id<Unit>? Other);

/// <summary>
/// The talk of a whole quest: names for the foes, and for each who speaks on the way and at home their own words for what they have to say. Whoever speaks
/// before a room doesn't know how it goes.
/// </summary>
/// <param name="Between">What they are to each other, each two of them once.</param>
/// <param name="HowSaid">How a line can sound.</param>
public sealed record QuestTalkDealt(
    Key<Place> Place,
    Key<EnemyKind> Against,
    Key<Difficulty> Difficulty,
    Origin Origin,
    Key<Weather> Weather,
    int Hour,
    Key<Country>? For,
    Seq<WalkerTold> Squad,
    Seq<TieTold> Between,
    Seq<RoomTold> Rooms,
    WalkEnd End,
    Seq<ToSay> Lines,
    Seq<Key<Noise>> HowSaid,
    int LongestLine,
    int LongestName) : Dealt
{
    public override AskSwitch Switch => AskSwitch.QuestStories;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() =>
    [
        .. from room in Rooms
           where room.Fight is not null
           select Field.Each(NamesIn(room.Room), room.Fight!.Foes.Count, name => Field.NameOf(NamesIn(room.Room), LongestName).Checked([name]) is [var good] ? good : null),
        .. Lines.SelectMany(line => SpokenWords.Form(line.Field, Squad.First(one => one.Unit == line.By).Who, LongestLine, HowSaid)),
    ];

    internal static QuestTalkDealt About(Reading reading, Walk walk)
    {
        Quest quest = walk.Quest;
        QuestTalk talk = reading.Telling();
        Id<Unit>[] squad = [.. walk.Squad.Select(walker => walker.Unit)];
        return new(quest.Place, reading.EnemyOf(quest), quest.Difficulty, quest.Origin, quest.Weather, quest.Hour, quest.Client,
            walk.Squad.Select(walker => new WalkerTold(walker.Unit, reading.Describe(walker.Unit), walker.Item)).ToSeq(),
            squad.SelectMany((one, number) => squad.Skip(number + 1).Select(other => new TieTold(one, reading.Phrase(one, other)))).ToSeq(),
            [.. Enumerable.Range(0, walk.Rooms).Where(room => quest.Rooms[room] is not TreasureRoom).Select(room => Told(walk, room))],
            walk.End!.Value,
            reading.TalkNow().Lines.Index().Where(line => line.Item.When is SaidWhen.BeforeRoom or SaidWhen.AfterRoom or SaidWhen.Home).Select(line =>
                new ToSay($"line-{(line.Index + 1).ToString(CultureInfo.InvariantCulture)}", line.Index, line.Item.When, line.Item.Room, line.Item.Remark.By, line.Item.Remark.Moment, line.Item.Remark.About)).ToSeq(),
            SpokenWords.Ways(reading), talk.LongestLine, talk.LongestName);
    }

    internal void Take(Change change, Request answered)
    {
        if (change.Now.TalkNow() is not { } talk || answered.Subject is not TalkOf { Quest: var quest } || talk.Quest != quest) return;
        Spoken[] lines = [.. talk.Lines];
        foreach (ToSay one in Lines) lines[one.Line] = lines[one.Line] with { Remark = SpokenWords.With(lines[one.Line].Remark, one.Field, answered) };
        Seq<FoesCalled> names = [.. from room in Rooms let called = answered.AnswerTo(NamesIn(room.Room)) where called is not null select new FoesCalled(room.Room, called)];
        change.Set(QuestState.Talk, talk with { Lines = lines.ToSeq(), FoeNames = names });
    }

    private static string NamesIn(int room) => $"foes-{(room + 1).ToString(CultureInfo.InvariantCulture)}";

    private static RoomTold Told(Walk walk, int room) => walk.Quest.Rooms[room] switch
    {
        FightRoom fight when walk.Fights.First(one => one.Room == room) is var how => new(room, fight.Where)
        {
            Fight = new(fight.Foes.Select(foe => new FoeTold(foe.Class, foe.Rank, foe.Drawn)).ToSeq(), fight.IsLast, how.Outcome,
                how.Squad.Where(one => one.Fell is not null).OrderBy(one => one.Fell).Select(one => one.Unit).ToSeq(), how.OnBoss?.Unit, how.Great, how.WasLong),
        },
        CheckRoom check when walk.Checks.First(one => one.Room == room) is var how => new(room, check.Where)
        {
            Check = new(check.Curio, check.Skill, (check as PrizeRoom)?.Prize, (check as HazardRoom)?.Hazard, how.By, how.Chance, how.IsPassed),
        },
        var other => new(room, other.Where),
    };
}
