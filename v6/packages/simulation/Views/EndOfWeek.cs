using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>"End the week?": what goes wrong in this week if it ends now, the quest that goes out, and what the next one brings. Nothing else (E-0690).</summary>
/// <param name="Quest">None: nobody is sent out.</param>
/// <param name="Waits">A squad could leave and was not sent: this sends it (D-1103 point 4789).</param>
/// <param name="OnBoard">So many quests wait there.</param>
/// <param name="Big">The worst first.</param>
/// <param name="Ends">None: it waits until there are fewer at work than the manpower allows (1121).</param>
public sealed record EndOfWeekView(int Week, QuestNotice? Quest, Seq<PersonView> Squad, SendSquad? Waits, int OnBoard, Seq<BigTrouble> Big, Seq<SmallTrouble> Small, SoonView? Next, EndWeek? Ends)
{
    /// <summary>Whoever leaves as it was agreed. Their own pages can still take it back (D-1103 point 4787).</summary>
    public Seq<GoodbyeView> Goodbyes { get; init; } = [];
}

/// <param name="How">"Retires", "Set free".</param>
public sealed record GoodbyeView(PersonView Who, Line How);

public sealed record GoodLacking(Named<Good> Good, Amount Has, Amount Needs)
{
    /// <summary>So much is missing.</summary>
    public Amount Lack => Needs - Has;
}

/// <summary>Something bought on the spot.</summary>
/// <param name="Does">None: there is too little gold.</param>
public sealed record MendView(Command? Does, int HowMany, PriceView Price);

/// <summary>A line of its own on the sheet, with what mends it.</summary>
public abstract record BigTrouble
{
    public sealed record TooManyAtWork(Amount Over) : BigTrouble;

    /// <summary>They went without something for too long.</summary>
    /// <param name="Missing">What there is too little of. Nothing: it is served nowhere, or switched off.</param>
    /// <param name="Mend">None: it can't be bought.</param>
    public sealed record Leaves(Seq<PersonView> Who, Line Without, Key<BuildingKind> Where, Seq<GoodLacking> Missing, MendView? Mend) : BigTrouble;

    public sealed record WithoutAJob(Seq<PersonView> Who) : BigTrouble;

    /// <param name="Goods">What lacks most first.</param>
    /// <param name="Morale">What the mercs get less for it, in the middle.</param>
    /// <param name="Mend">None: none of them can be bought.</param>
    public sealed record GoodsRunOut(Seq<GoodLacking> Goods, Amount Morale, MendView? Mend) : BigTrouble;

    /// <summary>A hard season is near, and the food doesn't last through it.</summary>
    public sealed record TooLittleStored(HardSeasonView Ahead) : BigTrouble;

    /// <summary>The season stops what is made there, and nothing else is left to do (D-1103 point 4803).</summary>
    /// <param name="Who">Who makes nothing at all. Nobody: some of everybody's work is lost.</param>
    public sealed record OutOfSeason(Seq<PersonView> Who, Key<BuildingKind> Building, Line Name, Line Season) : BigTrouble;

    /// <summary>More work is done than there are tiles for.</summary>
    public sealed record WorkIsWasted(Seq<WastedThere> Where, MendView Mend) : BigTrouble;
}

/// <param name="Work">That makes nothing.</param>
public sealed record WastedThere(Key<BuildingKind> Building, Line Name, Amount Work);

/// <summary>A small line under the big ones. All that isn't only news leads to where it is mended.</summary>
public abstract record SmallTrouble
{
    public bool IsNews => this is SideQuestEnds or IsStored;

    public sealed record LessonWaits(PersonView Pupil, Line Why) : SmallTrouble;

    public sealed record ThrallsSlip(Amount Control, Amount Defiance) : SmallTrouble;

    public sealed record WithoutACell(int HowMany) : SmallTrouble;

    /// <summary>Only news: a hard season is near, and there is food enough.</summary>
    public sealed record IsStored(HardSeasonView Ahead) : SmallTrouble;

    /// <summary>They were called back from retirement, and can still be let stay, in the Mail Room.</summary>
    public sealed record IsOnTheWay(PersonView Who) : SmallTrouble;

    /// <summary>Only news: it can't be done any more, or the player lets it go.</summary>
    /// <param name="Good">What they want, where it is a good.</param>
    /// <param name="Skill">What they want somebody for.</param>
    public sealed record SideQuestEnds(GoodLacking? Good, Named<Skill>? Skill, int? Level, Amount Gold) : SmallTrouble;
}

/// <summary>A building that makes more, or less, in the season that comes: something grows there again, or no longer.</summary>
public sealed record FieldsTurn(Key<BuildingKind> Building, Line Name, bool BearsMore);

/// <summary>What is certain of the next week.</summary>
public abstract record SoonView
{
    /// <param name="Farm">What it does to the fields. None: nothing, or there are none.</param>
    public sealed record SeasonComes(Key<Season> Season, Line Name, FieldsTurn? Farm) : SoonView;

    /// <summary>Raiders, or collectors, strike as this week ends, and nobody goes to meet them.</summary>
    public sealed record TheyStrike(Line Called) : SoonView;
}

public static class EndOfWeekShown
{
    /// <param name="coming">None: it is still being worked out; what hangs on it isn't there yet.</param>
    public static EndOfWeekView EndOfWeek(this Reading reading, Forecast? coming)
    {
        QuestBoardView board = reading.QuestBoardView();
        QuestNotice? quest = board.Notices.FirstOrDefault(notice => notice.Id == board.Sent);
        List<BigTrouble> big = [];
        if (reading.OverManpower() is var over && over > Amount.Zero) big.Add(new BigTrouble.TooManyAtWork(over));
        Lacking[] lacking = [.. Lacks(reading, coming)];
        if (Leaving(reading, coming, lacking) is { } leaves) big.Add(leaves);
        if (reading.Mercs().Concat(reading.Thralls()).Where(reading.IsIdle).Select(unit => reading.PersonView(unit)).OrderByDescending(who => who.Level).ToSeq() is { Count: > 0 } idle) big.Add(new BigTrouble.WithoutAJob(idle));
        if (lacking.Length > 0) big.Add(new BigTrouble.GoodsRunOut(lacking.Select(one => one.Shown).ToSeq(), MoraleLost(reading, coming), Buys(reading, lacking)));
        if (reading.HardSeasonAhead() is { IsEnough: false } hard) big.Add(new BigTrouble.TooLittleStored(hard));
        big.AddRange(StoppedBySeason(reading));
        if (Wasted(reading) is { } wasted) big.Add(wasted);
        EndWeek ends = new();
        return new(reading.Week(), quest, quest?.Squad.Select(unit => reading.PersonView(unit)).ToSeq() ?? [], reading.WaitsForSend() is { } waits ? new(waits) : null, board.Notices.Count, big.ToSeq(), Small(reading, coming).ToSeq(), Next(reading, board), reading.Refuse(ends) is null ? ends : null) { Goodbyes = Goodbyes(reading) };
    }

    private static Seq<GoodbyeView> Goodbyes(Reading reading) => (
        from unit in reading.Company().Concat(reading.Captives())
        let leaves = reading.LeavesBy(unit)
        where leaves is not null
        select new GoodbyeView(reading.PersonView(unit), leaves switch
        {
            Departure.Retired => Line.Of("end-week/going/retires"),
            Departure.BackToPens => Line.Of("end-week/going/to-pens"),
            Departure.LetGo => Line.Of("end-week/going/set-free"),
            Departure.Sold => Line.Of("end-week/going/sold"),
            _ => Line.Of("end-week/going/dismissed"),
        })).ToSeq();

    private sealed record Lacking(Key<Good> Good, GoodLacking Shown);

    // What work and needs would use, had there been enough, against what they do use.
    private static IEnumerable<Lacking> Lacks(Reading reading, Forecast? coming) =>
        from one in coming?.Stock ?? []
        where one.Page.Wanted > one.Page.Used && reading.GoodOf(one.What) is not null
        let good = reading.GoodOf(one.What)!.Key
        orderby one.Page.Wanted - one.Page.Used descending, good.Name
        select new Lacking(good, new(new(good, reading.NameOf(good)), one.Page.Used, one.Page.Wanted));

    private static BigTrouble.Leaves? Leaving(Reading reading, Forecast? coming, Lacking[] lacking)
    {
        LeftHungry[] all = [.. coming?.Told.OfType<LeftHungry>() ?? []];
        if (all.Length == 0) return null;
        HashSet<Key<Good>> served = [.. all.Select(left => left.Need).Distinct().SelectMany(need => reading.ItemsFor(need)).Select(item => item.Good)];
        Lacking[] missing = [.. lacking.Where(one => served.Contains(one.Good))];
        return new(all.Select(left => reading.PersonView(left.Unit)).ToSeq(), reading.NameOf(all[0].Need), reading.BuildingFor(all[0].Need), missing.Select(one => one.Shown).ToSeq(), Buys(reading, missing));
    }

    private static MendView? Buys(Reading reading, Lacking[] lacking)
    {
        Price[] basket = [.. lacking.Where(one => reading.WhyNotSold(one.Good) is null).Select(one => new Price(Holdings.Of(one.Good), Amount.Of(Rounding.Wholes(one.Shown.Lack))))];
        if (basket.Length == 0) return null;
        BuyGoods buys = new(basket.ToSeq());
        return new(reading.Refuse(buys) is null ? buys : null, (int)basket.Sum(one => one.HowMuch.Hundredths / 100), BuildShown.Price(reading, reading.CostOf(buys))[0]);
    }

    // As everybody's portion is counted when they eat: the part that isn't there gives nothing.
    private static Amount MoraleLost(Reading reading, Forecast? coming)
    {
        int mercs = reading.Mercs().Count;
        if (mercs == 0) return Amount.Zero;
        Dictionary<Key<Good>, Share> lost = coming?.Told.OfType<NeedShort>().GroupBy(one => one.Good).ToDictionary(one => one.Key, one => Share.All - one.First().Cover) ?? [];
        Amount points = reading.The<NeedNumbers>().Of(Standing.Merc).Points;
        return reading.NeedsOf(Standing.Merc).SelectMany(need => reading.PageOf(need.Key)).Where(line => lost.ContainsKey(line.Item.Good))
            .Aggregate(Amount.Zero, (sum, line) => sum + points * lost[line.Item.Good] * line.Getting) / Amount.Of(mercs);
    }

    private static IEnumerable<BigTrouble.OutOfSeason> StoppedBySeason(Reading reading) =>
        from kind in reading.Defs<BuildingKind>()
        where IsStoppedBySeason(reading, kind.Key)
        let busy = reading.PlanOf(kind.Key)!.Tiles.Where(tile => tile.Makes > Amount.Zero).SelectMany(tile => tile.By).ToHashSet()
        select new BigTrouble.OutOfSeason(reading.Workers(kind.Key).Where(unit => !busy.Contains(unit)).Select(unit => reading.PersonView(unit)).ToSeq(), kind.Key, reading.BuildingName(kind.Key), reading.NameOf(reading.SeasonOf(reading.Week()).Key));

    /// <summary>More tiles wouldn't help: those that are there can't be worked now.</summary>
    private static bool IsStoppedBySeason(Reading reading, Key<BuildingKind> building) =>
        reading.PlanOf(building) is { } plan && plan.Wasted > Amount.Zero && plan.Tiles.Any(tile => tile.Stop == TileStop.OutOfSeason);

    private static BigTrouble.WorkIsWasted? Wasted(Reading reading)
    {
        (Key<BuildingKind> Building, int Tiles, Amount Work)[] all =
        [
            .. reading.Defs<BuildingKind>().Select(kind => (kind.Key, Tiles: reading.MissingTiles(kind.Key), Work: reading.PlanOf(kind.Key)?.Wasted ?? Amount.Zero))
                .Where(one => one.Tiles > 0 && !IsStoppedBySeason(reading, one.Key)).OrderByDescending(one => one.Work),
        ];
        if (all.Length == 0) return null;
        BuyTiles buys = new(all.Select(one => new TilesFor(one.Building, one.Tiles)).ToSeq());
        return new(all.Select(one => new WastedThere(one.Building, reading.BuildingName(one.Building), one.Work)).ToSeq(),
            new(reading.Refuse(buys) is null ? buys : null, all.Sum(one => one.Tiles), BuildShown.Price(reading, reading.CostOf(buys))[0]));
    }

    private static IEnumerable<SmallTrouble> Small(Reading reading, Forecast? coming)
    {
        if (reading.HardSeasonAhead() is { IsEnough: true } hard) yield return new SmallTrouble.IsStored(hard);
        if (reading.WhoComesBack() is { } back) yield return new SmallTrouble.IsOnTheWay(reading.PersonView(back));
        if (reading.Control() is var control && reading.Defiance() is var defiance && control < defiance) yield return new SmallTrouble.ThrallsSlip(control, defiance);
        if (reading.Captives().Count - reading.AllPens() is var without and > 0) yield return new SmallTrouble.WithoutACell(without);
        foreach (LessonWaited waited in coming?.Told.OfType<LessonWaited>() ?? [])
            yield return new SmallTrouble.LessonWaits(reading.PersonView(waited.Lesson.Pupil), TeachingShown.WhyWaits(waited.Lesson, waited.Why));
        foreach (SideQuest side in reading.SideQuests().Where(side => side.LastWeek == reading.Week() && !side.IsPromised)) yield return Ends(reading, side);
    }

    private static SmallTrouble.SideQuestEnds Ends(Reading reading, SideQuest side) => side.Asks switch
    {
        AsksGoods goods => new(new(new(goods.Good, reading.NameOf(goods.Good)), reading.Free(Holdings.Of(goods.Good)), goods.HowMuch), null, null, side.Gold),
        AsksLoan loan => new(null, new(loan.Skill, reading.NameOf(loan.Skill)), loan.Level, side.Gold),
        AsksCaptive captive => new(null, new(captive.Skill, reading.NameOf(captive.Skill)), captive.Level, side.Gold),
        _ => new(null, null, null, side.Gold),
    };

    private static SoonView? Next(Reading reading, QuestBoardView board)
    {
        if (reading.Board().FirstOrDefault(card => card.LastWeek == reading.Week() && card.Id != board.Sent && reading.ThreatOf(card.Id) is Raiders or Collectors) is { } threat) return new SoonView.TheyStrike(reading.CalledOf(threat));
        Key<Season> next = reading.SeasonOf(reading.Week() + 1).Key;
        Key<Season> now = reading.SeasonOf(reading.Week()).Key;
        return next == now ? null : new SoonView.SeasonComes(next, reading.NameOf(next), Turn(reading, now, next));
    }

    private static FieldsTurn? Turn(Reading reading, Key<Season> now, Key<Season> next) => (
        from recipe in reading.Defs<Recipe>()
        where recipe.NotIn.Contains(now) != recipe.NotIn.Contains(next) && reading.Standing(recipe.Building) is not null
        orderby recipe.Order
        select new FieldsTurn(recipe.Building, reading.BuildingName(recipe.Building), recipe.NotIn.Contains(now))).FirstOrDefault();
}
