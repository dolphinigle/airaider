using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>What an event does for some weeks to numbers of others: what a building puts out, what somebody gets done, how much of a need is used.</summary>
internal static class ToNumbers
{
    public static Deed Move(Doing doing, MovesOutput output)
    {
        bool isRuined = doing.Row.Does.OfType<RuinsGoodsOfBuilding>().Any(ruins => ruins.Building == output.Of);
        Lasting size = isRuined ? Needed(doing, doing.Size.OutputOfRuined) : doing.Size.Output;
        Share by = Signed(size.Size, output.Way);
        Run(doing, WorkModule.OutputTimes, new InBuilding(output.Of), by, size.Weeks);
        return new(output, Line.Of("events/output", ("building", doing.Now.NameOf(output.Of)), ("by", by)), size.Weeks);
    }

    /// <summary>What it does to one is worth as much as what it does to several together.</summary>
    public static IEnumerable<Deed> Move(Doing doing, MovesWork work)
    {
        (Lasting one, Lasting all) = (doing.Size.WorkOfOne, doing.Size.WorkOfAll);
        switch (work.Of)
        {
            case Affects.Mercs: return [OfAll(new AllOf(Standing.Merc), Line.Of("events/work-of-mercs", By(all)))];
            case Affects.Thralls: return [OfAll(new AllOf(Standing.Thrall), Line.Of("events/work-of-thralls", By(all)))];
            case Affects.Everybody: return [OfAll(new WholeGame(), Line.Of("events/work-of-everybody", By(all)))];
        }
        Seq<Id<Unit>> who = ToPeople.Touched(doing, work.Of);
        if (who.Count == 0) return [];
        Share each = new(Rounding.Divide(one.Size.Parts, who.Count));
        Lasting size = each > all.Size ? one with { Size = each } : all;
        foreach (Id<Unit> unit in who) Run(doing, WorkModule.UnitWork, new OneUnit(unit), Signed(size.Size, work.Way), size.Weeks);
        return [.. who.Select(unit => new Deed(work, Line.Of("events/work-of", ("who", new Somebody(unit)), By(size)), size.Weeks))];

        (string, Said) By(Lasting much) => ("by", Signed(much.Size, work.Way));

        Deed OfAll(Whom whom, Line says)
        {
            Run(doing, WorkModule.UnitWork, whom, Signed(all.Size, work.Way), all.Weeks);
            return new(work, says, all.Weeks);
        }
    }

    public static Deed Move(Doing doing, MovesNeed need)
    {
        (string, Said) name = ("need", doing.Now.NameOf(need.Need));
        if (need.Pace == Pace.Free)
        {
            doing.Change.MeetFree(need.Need, doing.Size.FreeWeeks);
            return new(need, Line.Of("events/need-free", name), doing.Size.FreeWeeks);
        }
        Lasting size = need.Pace == Pace.Slower ? Needed(doing, doing.Size.Slower) : doing.Size.Faster;
        Share by = Signed(size.Size, need.Pace == Pace.Slower ? Way.Down : Way.Up);
        Run(doing, NeedsModule.Takes, new ForNeed(need.Need), by, size.Weeks);
        return new(need, Line.Of("events/need-uses", name, ("by", by)), size.Weeks);
    }

    public static Deed Move(Doing doing, MovesQuestPay pay)
    {
        Share by = Signed(doing.Size.QuestPay, pay.Way);
        Run(doing, QuestsModule.QuestGold, new WholeGame(), by, weeks: 1);
        return new(pay, Line.Of("events/quest-pays", ("by", by)), Weeks: 1);
    }

    /// <summary>As much stronger as the quest then pays more.</summary>
    public static Deed Harden(Doing doing, HardensQuest harder)
    {
        Run(doing, QuestsModule.FoeHp, new WholeGame(), doing.Size.QuestPay, weeks: 1);
        return new(harder, Line.Of("events/quest-foes", ("by", doing.Size.QuestPay)), Weeks: 1);
    }

    public static T Needed<T>(Doing doing, T? size) where T : class => size ?? throw new InvalidOperationException($"{doing.Row.Key} does what no event of its stars does.");

    /// <summary>More than all there is can't be taken.</summary>
    private static Share Signed(Share size, Way way) => way == Way.Up ? size : size > Share.All ? -Share.All : -size;

    private static void Run(Doing doing, Stat stat, Whom whom, Share by, int weeks) =>
        doing.Change.Put(EventState.Running, doing.Change.NewId<Running>(), new(stat.Name, new(Doing.Why(doing.Now), whom) { Share = by }, doing.Now.Week() + weeks - 1));

    internal static void Add(Registry to) => to.Gives((reading, stat) => reading.Of(EventState.Running.Table).Values.Where(one => one.Stat == stat.Name).Select(one => one.Gives));

    /// <summary>What held until last week holds no longer.</summary>
    internal static void EndWhatIsOver(this Change change)
    {
        foreach ((Id<Running> id, Running one) in change.Now.Of(EventState.Running.Table))
        {
            if (one.LastWeek >= change.Now.Week()) continue;
            change.Drop(EventState.Running, id);
            change.Tell(new EventWoreOff(one));
        }
    }
}
