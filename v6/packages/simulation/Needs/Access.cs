using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>A good on the page of a need.</summary>
/// <param name="Getting">So many of them have it.</param>
/// <param name="Keep">For these it is the last good of a basic need, so it can't be taken from them.</param>
public sealed record PageLine(NeedItem Item, ServingRule Rule, int Getting, Seq<Id<Unit>> Keep);

/// <summary>
/// Who is given what. A merc is never left without any good of a basic need: the last one stays, and if all they were given is gone from the
/// page, they get what is there with the building.
/// </summary>
public static class Access
{
    public static bool Gets(this Reading reading, Id<Unit> unit, Key<Good> good) => !Refusals(reading, unit).Contains(good)
        || BasicNeeds(reading, unit).Any(need => reading.ItemsFor(need)[0].Good == good && !Eaten(reading, need).Any(other => !Refusals(reading, unit).Contains(other)));

    /// <summary>The basic need for which it is all they have. None: it can be taken from them.</summary>
    public static Key<Need>? KeepsFor(this Reading reading, Id<Unit> unit, Key<Good> good) => !reading.Gets(unit, good) ? null
        : BasicNeeds(reading, unit).Where(need => Eaten(reading, need) is var goods && (goods.Contains(good) || reading.ItemsFor(need)[0].Good == good)
            && !goods.Any(other => other != good && !Refusals(reading, unit).Contains(other))).Select(need => (Key<Need>?)need).FirstOrDefault();

    public static ServingRule RuleFor(this Reading reading, GoodFor what) => reading.Row(NeedState.Rules.Table, what) ?? ServingRule.ForAll;

    public static Seq<PageLine> PageOf(this Reading reading, Key<Need> need)
    {
        Standing whose = reading.Def(need).Whose;
        return reading.ItemsFor(need).Select(item => new PageLine(item, reading.RuleFor(new(whose, item.Good)), reading.All(whose).Count(unit => reading.Gets(unit, item.Good)),
            reading.All(whose).Where(unit => reading.KeepsFor(unit, item.Good) is not null).ToSeq())).ToSeq();
    }

    internal static Seq<Id<Unit>> All(this Reading reading, Standing whose) => whose == Standing.Merc ? reading.Mercs() : reading.Thralls();

    internal static void Add(Registry to)
    {
        to.Command<Tick>(WhyNotTick, (change, tick) =>
        {
            GoodFor what = new(change.Now.Unit(tick.Unit).Standing, tick.Good);
            ServingRule rule = change.Now.RuleFor(what);
            SetGiven(change, tick.Unit, tick.Good, tick.IsOn);
            if (rule.To != ServedTo.Custom) change.Put(NeedState.Rules, what, rule with { To = ServedTo.Custom });
            HoldNobody(change, what.Whose);
        });
        to.Command<SetServing>((reading, set) => WhyNotServed(reading, set.What), (change, set) => Serve(change, set.What, set.To));
        to.Command<SetNewcomers>(
            (reading, set) => reading.RuleFor(set.What).To == ServedTo.Custom ? null : Refusal.Because("needs/same-for-all"),
            (change, set) => change.Put(NeedState.Rules, set.What, new(ServedTo.Custom, set.GetIt)));
        to.Offer<GoodFor>((_, what) => [.. Enum.GetValues<ServedTo>().Select(one => new SetServing(what, one)), new SetNewcomers(what, true), new SetNewcomers(what, false)]);
        to.Offer<Id<Unit>>((reading, unit) => Offered(reading, unit).Select(good => new Tick(unit, good, !reading.Gets(unit, good))));
        // Something new to have may free others of the last good they kept.
        to.Hear<UpgradeBought>((change, bought) => ReleaseWith(change, bought.Upgrade));
        to.Hear<ToggleSwitched>((change, switched) => ReleaseWith(change, switched.Toggle));
    }

    private static void ReleaseWith(Change change, Key<UpgradeKind> toggle)
    {
        if (change.Now.Def(toggle).Group == UpgradeGroup.NeedToggle) HoldNobody(change, Standing.Merc);
    }

    /// <summary>Somebody new gets each good as its rule says.</summary>
    internal static void Welcome(Change change, Id<Unit> unit)
    {
        change.Drop(NeedState.Refused, unit);
        Standing whose = change.Now.Unit(unit).Standing;
        foreach ((GoodFor what, ServingRule rule) in change.Now.Of(NeedState.Rules.Table))
            if (what.Whose == whose && !rule.NewcomersToo && change.Now.KeepsFor(unit, what.Good) is null) SetGiven(change, unit, what.Good, isOn: false);
    }

    private static void Serve(Change change, GoodFor what, ServedTo to)
    {
        ServingRule rule = change.Now.RuleFor(what);
        if (to == ServedTo.Everyone) change.Drop(NeedState.Rules, what);
        else change.Put(NeedState.Rules, what, new(to, to == ServedTo.Custom && rule.NewcomersToo));
        if (to == ServedTo.Everyone)
            foreach (Id<Unit> unit in change.Now.All(what.Whose)) SetGiven(change, unit, what.Good, isOn: true);
        HoldNobody(change, what.Whose);
    }

    /// <summary>What nobody gets is taken from whoever kept it only for want of another.</summary>
    private static void HoldNobody(Change change, Standing whose)
    {
        foreach ((GoodFor what, ServingRule rule) in change.Now.Of(NeedState.Rules.Table))
        {
            if (what.Whose != whose || rule.To != ServedTo.Nobody) continue;
            foreach (Id<Unit> unit in change.Now.All(whose))
                if (!Refusals(change.Now, unit).Contains(what.Good) && change.Now.KeepsFor(unit, what.Good) is null) SetGiven(change, unit, what.Good, isOn: false);
        }
    }

    private static void SetGiven(Change change, Id<Unit> unit, Key<Good> good, bool isOn)
    {
        Seq<Key<Good>> refused = Refusals(change.Now, unit), now = isOn ? refused.Where(one => one != good).ToSeq() : refused.Contains(good) ? refused : [.. refused, good];
        if (now.Count == 0) change.Drop(NeedState.Refused, unit);
        else change.Put(NeedState.Refused, unit, new(now));
    }

    private static Refusal? WhyNotTick(Reading reading, Tick tick)
    {
        if (!reading.IsOfTheCompany(tick.Unit)) return Refusal.Because("needs/has-none", ("who", new Somebody(tick.Unit)));
        if (!Offered(reading, tick.Unit).Contains(tick.Good)) return Refusal.Because("needs/not-served");
        return !tick.IsOn && reading.KeepsFor(tick.Unit, tick.Good) is { } need ? Refusal.Because("needs/last-of-basic", ("need", reading.NameOf(need)), ("who", new Somebody(tick.Unit))) : null;
    }

    private static Refusal? WhyNotServed(Reading reading, GoodFor what) => reading.NeedsOf(what.Whose).Any(need => reading.ItemsFor(need.Key).Any(item => item.Good == what.Good)) ? null : Refusal.Because("needs/not-served");

    /// <summary>What can be ticked for them: what is on their side's pages, and their own comforts.</summary>
    private static IEnumerable<Key<Good>> Offered(Reading reading, Id<Unit> unit) => reading.NeedsOf(reading.Unit(unit).Standing).SelectMany(need => reading.ItemsFor(need.Key)).Select(item => item.Good)
        .Concat(reading.ComfortsOf(unit).Select(comfort => comfort.Good)).Distinct();

    private static Seq<Key<Good>> Refusals(Reading reading, Id<Unit> unit) => reading.Row(NeedState.Refused.Table, unit)?.Goods ?? [];

    private static IEnumerable<Key<Need>> BasicNeeds(Reading reading, Id<Unit> unit) => reading.NeedsOf(reading.Unit(unit).Standing).Where(need => need.IsBasic && reading.ItemsFor(need.Key).Count > 0).Select(need => need.Key);

    private static IEnumerable<Key<Good>> Eaten(Reading reading, Key<Need> need) => reading.ItemsFor(need).Select(item => item.Good).Where(good => !reading.Def(good).WearsOut);
}
