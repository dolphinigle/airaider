using Misfits.Core;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>Whose skill an item for no single skill is for.</summary>
public enum Which { Picked, Main, Random }

/// <summary>What is used on somebody who is here.</summary>
public abstract record UseOnSomebody : Use
{
    /// <summary>Captives too. Most is only for mercs and thralls.</summary>
    public bool AlsoCaptives { get; init; }

    public sealed override IEnumerable<Aim> Aims(Reading reading, Item item) => reading.Here().SelectMany(unit => AimsAt(reading, item, unit));

    public sealed override Refusal? WhyNot(Reading reading, Item item, Aim on) => on is not AtUnit at ? Refusal.Because("items/not-on-this")
        : !reading.IsHere(at.Unit) ? Refusal.Because("units/not-here", ("who", new Somebody(at.Unit)))
        : !AlsoCaptives && reading.Unit(at.Unit).Standing == Standing.Captive ? Refusal.Because("items/not-on-captives")
        : WhyNotThem(reading, item, at);

    public sealed override IEnumerable<May> MayCome(Reading reading, Item item, Aim on) => MayComeOf(reading, item, (AtUnit)on);

    public sealed override void Run(Change change, Dice dice, Item item, Aim on) => RunOn(change, dice, item, (AtUnit)on);

    protected virtual IEnumerable<AtUnit> AimsAt(Reading reading, Item item, Id<Unit> unit) => [new(unit)];
    protected abstract Refusal? WhyNotThem(Reading reading, Item item, AtUnit at);
    protected abstract IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at);
    protected abstract void RunOn(Change change, Dice dice, Item item, AtUnit at);

    /// <summary>One of these, each equally likely.</summary>
    protected static IEnumerable<May> OneOf<T>(IReadOnlyCollection<T> all, Func<T, Line> what) => all.Select(one => new May(what(one), Part(all.Count)));

    protected static Share Part(int of) => new(Rounding.Divide(Share.Whole, of));

    protected static Said Say(Star star) => star.ToString();
}

/// <summary>What touches one skill of somebody: the item's own, their main one, or one the player picks.</summary>
public abstract record UseOnSkill(Which Which) : UseOnSomebody
{
    protected sealed override IEnumerable<AtUnit> AimsAt(Reading reading, Item item, Id<Unit> unit) =>
        item.Skill is not null || Which != Which.Picked ? [new(unit)] : reading.SkillsOf(unit).Keys.Select(skill => new AtUnit(unit, skill));

    protected sealed override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at)
    {
        if (item.Skill is null && Which == Which.Random)
        {
            Refusal?[] why = [.. reading.SkillsOf(at.Unit).Keys.Select(skill => WhyNotSkill(reading, item, at.Unit, skill))];
            return why.Any(no => no is null) ? null : why[0];
        }
        if (SkillOf(reading, item, at) is not { } one) return Refusal.Because("items/pick-a-skill");
        return reading.SkillsOf(at.Unit).ContainsKey(one) ? WhyNotSkill(reading, item, at.Unit, one) : Refusal.Because("items/lacks-skill", ("who", new Somebody(at.Unit)), ("skill", reading.NameOf(one)));
    }

    protected Key<Skill>? SkillOf(Reading reading, Item item, AtUnit at) => item.Skill ?? Which switch
    {
        Which.Main => reading.Unit(at.Unit).MainSkill,
        Which.Picked => at.Skill,
        _ => null,
    };

    protected abstract Refusal? WhyNotSkill(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill);
}

/// <summary>Half a star more in a skill, never past the item's own stars. Level and XP stay.</summary>
public sealed record RaisesStar(Which Which) : UseOnSkill(Which)
{
    /// <summary>How often it takes half a star instead.</summary>
    public Share Fails { get; init; }

    public override bool IsFor(Skill skill, Star? star) => skill.LeastStar < star;

    protected override Refusal? WhyNotSkill(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill) => reading.SkillsOf(unit)[skill].Star is var has && has >= item.Star
        ? Refusal.Because("items/star-already", ("skill", reading.NameOf(skill)), ("star", Say(has))) : null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at)
    {
        Key<Skill> skill = SkillOf(reading, item, at)!.Value;
        Star has = reading.SkillsOf(at.Unit)[skill].Star;
        yield return new(Becomes(new(has.Halves + 1)), Share.All - Fails);
        if (Fails == Share.None) yield break;
        yield return new(has > reading.Def(skill).LeastStar ? Becomes(new(has.Halves - 1)) : Line.Of("items/star-stays", ("skill", reading.NameOf(skill)), ("star", Say(has))), Fails);

        Line Becomes(Star star) => Line.Of("items/star-becomes", ("skill", reading.NameOf(skill)), ("from", Say(has)), ("to", Say(star)));
    }

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at)
    {
        Key<Skill> skill = SkillOf(change.Now, item, at)!.Value;
        if (Fails > Share.None && dice.Chance(Fails)) change.LowerStar(at.Unit, skill);
        else change.RaiseStar(at.Unit, skill, item.Star!.Value);
    }
}

/// <summary>As much XP as the item is worth in gold.</summary>
public sealed record GivesXp(Which Which) : UseOnSkill(Which)
{
    private const string Name = "a book";

    protected override Refusal? WhyNotSkill(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill) =>
        Learned(reading, item, unit, skill).Counted == Amount.Zero ? Refusal.Because("items/learns-nothing", ("who", new Somebody(unit))) : null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at) =>
        SkillOf(reading, item, at) is { } one ? [new(Learns(reading, item, at.Unit, one), Share.All)]
            : OneOf([.. reading.SkillsOf(at.Unit).Keys], skill => Learns(reading, item, at.Unit, skill));

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) =>
        change.GiveXp(at.Unit, SkillOf(change.Now, item, at) ?? dice.Pick([.. change.Now.SkillsOf(at.Unit).Keys]), change.Now.WorthOf(item), Teacher.Item);

    private static Line Learns(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill)
    {
        (int level, Amount counted) = Learned(reading, item, unit, skill);
        int before = reading.SkillsOf(unit)[skill].Level;
        return level > before ? Line.Of("items/level-becomes", ("skill", reading.NameOf(skill)), ("from", Amount.Of(before)), ("to", Amount.Of(level)))
            : Line.Of("items/xp-more", ("skill", reading.NameOf(skill)), ("xp", counted));
    }

    /// <summary>The giving itself, tried on the side, so it can't promise what then doesn't come.</summary>
    private static (int Level, Amount Counted) Learned(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill) =>
        reading.If([new Step(Name, change => change.GiveXp(unit, skill, change.Now.WorthOf(item), Teacher.Item))],
            after => (after.Now.SkillsOf(unit)[skill].Level, after.Facts.OfType<XpGained>().Single().Xp));
}
