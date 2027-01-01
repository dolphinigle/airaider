namespace Misfits.Core.Tests.World;

internal sealed record ThatUnit(Id<Unit> Unit) : Whom;
internal sealed record AllRooms : Whom;

internal sealed record HasSkill(Role<Id<Unit>> Who, string Skill) : Condition;
internal sealed record AreBefore(Role<Id<Unit>> Who, Role<Id<Unit>> Whom) : Condition;
internal sealed record IsRich : Condition;

internal sealed record GiveGold(int Pieces) : Effect;
internal sealed record SendAway(Role<Id<Unit>> Who) : Effect;

internal sealed record Paid(string For, int Pieces) : Fact;
internal sealed record DeedDone(Id<Unit> Unit, string Skill, int Foes, bool Passed) : Fact;
/// <param name="With">None: bare-handed.</param>
/// <param name="Before">What they did before it.</param>
internal sealed record DeedPraised(DeedDone Deed, Said? With, Seq<DeedDone> Before) : Fact;

/// <summary>The work of one unit in one building.</summary>
internal readonly record struct UnitIn(Id<Unit> Unit, Key<BuildingDef> Building);

internal sealed record Happen(Seq<Effect> Effects, Id<Unit> A) : Command;
internal sealed record SetGift(Bonus Bonus) : Command;
internal sealed record Buy(string What, int Pieces) : Command;

/// <summary>Teaches the shared languages a few words, as each module does with its own.</summary>
internal sealed class LanguageModule : Module
{
    public static readonly Role<Id<Unit>> A = new("A"), B = new("B");
    private static readonly Pen<Gift> GiftPen = new("gift", 1, new(null));

    public static readonly Stat<Id<Room>, Amount> Output = new("Output", (reading, room) =>
        [new AllRooms(), .. reading.Get(WorkModule.View, room).Workers.Count == 0 ? [] : reading.Of(WorkModule.Jobs).Values.Where(job => job.Room == room).Select(job => new ThatUnit(job.Unit))]);
    public static readonly Stat<UnitIn, Share> UnitWork = new("UnitWork", (_, subject) => [new ThatUnit(subject.Unit)]) { Of = Aspect<UnitIn>.By(subject => subject.Building) };
    /// <summary>Raises what is given, and is raised itself by the same givers.</summary>
    public static readonly Stat<TheGame, Share> Strength = Stat.OfGame<Share>("Strength");

    /// <summary>Given to every cook: rows of content.</summary>
    public Seq<BonusRow> CooksHave { get; init; } = [];
    /// <summary>What everybody brings along.</summary>
    public Seq<BonusRow> AllBring { get; init; } = [];
    /// <summary>For whom it was looked up what they bring along.</summary>
    public List<Id<Unit>> Asked { get; } = [];

    public override void Add(Registry to)
    {
        to.Part(GiftPen.Part);
        to.Stat(Output);
        to.Stat(UnitWork);
        to.Stat(Strength);
        to.Whom<ThatUnit>();
        to.Whom<AllRooms>();
        to.Fact<Paid>();
        to.Fact<DeedDone>();
        to.Fact<DeedPraised>();
        to.Roles([A, B], reading => reading.Of(UnitsModule.Units).Keys);
        to.Condition<HasSkill>((reading, has, cast) => reading.Row(UnitsModule.Units, cast.Who(has.Who))!.Skills.ContainsKey(has.Skill));
        to.Condition<AreBefore>((_, before, cast) => cast.Who(before.Who).Number < cast.Who(before.Whom).Number);
        to.Condition<IsRich>((reading, _, _) => reading.Of(FortModule.Gold).Pieces >= 100);
        to.Effect<GiveGold>((change, give, _, why) =>
        {
            FortModule.Earn(change, give.Pieces);
            change.Tell(new Paid(why.Key, give.Pieces));
        });
        to.Effect<SendAway>((change, away, cast, _) => UnitsModule.Leave(change, cast.Who(away.Who)));
        to.Gives((reading, stat) => reading.Of(GiftPen.Part).Bonus is { } gift && stat == Output ? [gift with { Share = gift.Share * reading.Raise(Strength, Share.All).Total }] : []);
        to.GivesTo<ThatUnit>((reading, stat, one) =>
        {
            Asked.Add(one.Unit);
            return reading.Give(stat, AllBring, Line.Of("trait"), one, Cast.Nobody.With(A, one.Unit), Share.All);
        });
        to.Gives((reading, stat) => reading.Of(UnitsModule.Units).Keys.SelectMany(unit =>
            reading.Give(stat, CooksHave, Line.Of("cook"), new ThatUnit(unit), Cast.Nobody.With(A, unit), Share.All)));
        to.Command<Happen>((_, _) => null, (change, happen) => change.Do(happen.Effects, Cast.Nobody.With(A, happen.A), Line.Of("event")));
        to.Command<SetGift>((_, _) => null, (change, set) => change.Set(GiftPen, new(set.Bonus)));
        to.Command<Buy>((_, _) => null, (_, _) => { }, cost: (_, buy) => new() { Pays = [new(new("gold"), Amount.Of(buy.Pieces))] });
        to.Offer<string>((_, what) => [new Buy(what, 3)]);
    }

    private sealed record Gift(Bonus? Bonus);
}
