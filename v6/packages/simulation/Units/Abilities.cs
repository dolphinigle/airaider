using Misfits.Core;

namespace Misfits.Units;

public readonly record struct SkillOf(Id<Unit> Unit, Key<Skill> Skill);

/// <summary>What somebody can do now, with everything that helps or hinders them. Whoever needs a number of a person asks here.</summary>
public static class Abilities
{
    /// <summary>As born, less what wounds take, and then with relic and attack.</summary>
    public static Sum<Amount> AttributeNow(this Reading reading, Id<Unit> unit, Key<AttributeKind> attribute)
    {
        Sum<Amount> born = reading.BornAttribute(unit, attribute);
        WoundNumbers numbers = reading.The<WoundNumbers>();
        Bonus[] taken = [.. reading.WoundsOf(unit)
            .Where(wound => reading.Def(wound.Kind).Attribute == attribute)
            .Select(wound => new Bonus(Wounds.NameOf(wound), new OneUnit(unit)) { Of = attribute.Name, Plus = -(numbers.EachHalfStar * wound.Star.Halves).Hundredths })];
        // Whoever was born below the least stays there.
        Amount least = born.Total < numbers.Least ? born.Total : numbers.Least, hurt = born.Total + new Amount(taken.Sum(wound => wound.Plus));
        Sum<Amount> now = reading.Raise(UnitsModule.Attribute, new(unit, attribute), hurt < least ? least : hurt);
        return now with { Why = [.. born.Why, .. taken, .. now.Why] };
    }

    /// <summary>The level a skill works at. A skill they don't have works at nought.</summary>
    public static Sum<Amount> WorkingLevel(this Reading reading, Id<Unit> unit, Key<Skill> skill) => reading.SkillsOf(unit).GetValueOrDefault(skill) is { } own
        ? reading.Raise(UnitsModule.SkillLevel, new(unit, skill), Amount.Of(Math.Min(own.Level, reading.CarriedLevel(unit))))
        : new(Amount.Zero, []);

    /// <summary>Everybody begins a quest with all of them.</summary>
    /// <param name="besides">What would count too, were it so: an item they are only tried with.</param>
    public static Sum<Amount> HpOf(this Reading reading, Id<Unit> unit, Seq<Bonus>? besides = null)
    {
        GrowthNumbers numbers = reading.The<GrowthNumbers>();
        Sum<Amount> hp = reading.Raise(UnitsModule.Hp, unit, numbers.HpAt(reading.LevelNow(unit)), besides);
        return hp with { Total = Rounding.ToWhole(hp.Total) };
    }

    /// <summary>What attributes give: each point above the ordinary its share, each below takes it.</summary>
    internal static IEnumerable<Bonus> FromAttributes(Reading reading, Stat stat, OneUnit one)
    {
        if (stat == UnitsModule.SkillLevel) return OnSkills(reading, one);
        return reading.Defs<AttributeKind>().Where(attribute => attribute.Each.Any(row => row.Stat == stat.Name))
            .SelectMany(attribute => reading.Give(stat, attribute.Each, reading.NameOf(attribute.Key), one, Cast.Nobody, PointsOver(reading, one.Unit, attribute.Key)));
    }

    private static IEnumerable<Bonus> OnSkills(Reading reading, OneUnit one)
    {
        // Each once, not once for every skill.
        (AttributeKind Kind, Share Over, Line Name)[] attributes = [.. reading.Defs<AttributeKind>().Select(kind => (kind, PointsOver(reading, one.Unit, kind.Key), reading.NameOf(kind.Key)))];
        return
            from skill in reading.SkillsOf(one.Unit).Keys.Select(reading.Def)
            from attribute in attributes
            let each = (attribute.Kind.Key == skill.Attribute ? reading.The<GrowthNumbers>().SkillEach : Share.None) + (skill.Group == SkillGroup.Combat ? Share.None : attribute.Kind.OtherSkillsEach)
            let share = each * attribute.Over
            where share != Share.None
            select new Bonus(attribute.Name, one) { Of = skill.Key.Name, Share = share };
    }

    // One point is a whole share, so half a point gives half of what a point gives.
    private static Share PointsOver(Reading reading, Id<Unit> unit, Key<AttributeKind> attribute) =>
        (reading.AttributeNow(unit, attribute).Total - reading.The<GrowthNumbers>().OrdinaryAttribute).AsShare();
}
