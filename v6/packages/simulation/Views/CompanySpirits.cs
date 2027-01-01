using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>The Morale of all mercs or the Terror of all thralls: what makes it, and for whom it is too little.</summary>
/// <param name="Now">In the middle.</param>
/// <param name="After">After this week.</param>
/// <param name="ForLevel">So much carries level 1, 2, and so on.</param>
/// <param name="Carries">The level that the middle of it carries.</param>
/// <param name="Adds">What isn't a need and adds to it, in the middle: moods, traits, relics.</param>
/// <param name="Takes">The same of what takes away.</param>
/// <param name="People">Who is held back first, then by level.</param>
/// <param name="Hold">Only of Terror.</param>
public sealed record CompanySpiritsView(
    Standing Whose, Amount Now, Amount After, Seq<Amount> ForLevel, int Carries, Amount Adds, Amount Takes, Seq<NeedRowView> Needs, Seq<CarriedView> People, CompanyHoldView? Hold);

/// <param name="Page">None: the building for it doesn't stand.</param>
/// <param name="Gives">What everybody has of it, in the middle.</param>
public sealed record NeedRowView(Key<BuildingKind> Building, int Tier, Line Name, NeedPageView? Page, Amount Gives);

/// <param name="Needs">For the level they have; for the next one, where they have learned enough for it.</param>
public sealed record CarriedView(PersonView Who, Amount Has, Amount Needs)
{
    public bool IsHeld => Has < Needs;
}

/// <summary>Control against Defiance.</summary>
/// <param name="Share">Of everybody's Terror that is left.</param>
public sealed record CompanyHoldView(Amount Control, Amount Defiance, Share Share, Seq<HoldPart> Parts);

/// <param name="Tier">None: it doesn't stand.</param>
public sealed record HoldPart(Key<BuildingKind> Building, int? Tier, Line Name, Amount Gives);

public static class CompanySpiritsShown
{
    /// <param name="bar">What the bar says of them: the page says the same.</param>
    public static CompanySpiritsView? CompanySpirits(this Reading reading, Standing whose, SpiritsView? bar)
    {
        if (bar is null) return null;
        Seq<Id<Unit>> people = whose == Standing.Merc ? reading.Mercs() : reading.Thralls();
        Amount adds = Amount.Zero, takes = Amount.Zero;
        foreach (Id<Unit> unit in people)
        {
            HashSet<Entry> ofNeeds = [.. reading.NeedsMet(unit).SelectMany(met => met.Points)];
            foreach (Entry entry in reading.SpiritsNow(unit).Why.Where(entry => !ofNeeds.Contains(entry)))
                if (entry.Amount > Amount.Zero) adds += entry.Amount;
                else takes += entry.Amount;
        }
        return new(
            whose, bar.Now, bar.Now + bar.Change, reading.The<NeedNumbers>().Of(whose).ForLevel, reading.LevelCarriedBy(whose, bar.Now), adds / Amount.Of(people.Count), takes / Amount.Of(people.Count),
            reading.NeedsOf(whose).Select(need => Row(reading, need)).ToSeq(),
            people.Select(unit => Carried(reading, whose, unit))
                .OrderByDescending(one => one.IsHeld).ThenByDescending(one => one.Who.Level).ToSeq(),
            whose == Standing.Merc ? null : Hold(reading));
    }

    private static CarriedView Carried(Reading reading, Standing whose, Id<Unit> unit)
    {
        PersonView who = reading.PersonView(unit);
        return new(who, reading.SpiritsNow(unit).Points, reading.NeededFor(whose, reading.LevelOf(unit) + (who.ToNext >= Share.All ? 1 : 0)));
    }

    private static NeedRowView Row(Reading reading, Need need)
    {
        Key<BuildingKind> building = reading.BuildingFor(need.Key);
        NeedPageView? page = reading.Standing(building) is null ? null : reading.NeedPage(building, reading.UpgradesView(building));
        Amount gives = page is null or { People: 0 } ? Amount.Zero
            : page.Staff + page.Plates.Where(plate => plate.State == PlateState.On).Aggregate(Amount.Zero, (sum, plate) => sum + plate.Gives * plate.Getting) / Amount.Of(page.People);
        return new(building, reading.Standing(building)?.Tier ?? 1, reading.NameOf(need.Key), page, gives);
    }

    private static CompanyHoldView Hold(Reading reading) => new(
        reading.Control(), reading.Defiance(), reading.ControlShare(),
        reading.Defs<BuildingKind>().Where(kind => kind.Can.OfType<GivesControl>().Any()).OrderBy(kind => kind.Order)
            .Select(kind => new HoldPart(kind.Key, reading.Standing(kind.Key)?.Tier, reading.BuildingName(kind.Key), reading.WorkSum(kind.Key) is { } sum ? reading.ControlOf(sum.Output) : Amount.Zero)).ToSeq());
}
