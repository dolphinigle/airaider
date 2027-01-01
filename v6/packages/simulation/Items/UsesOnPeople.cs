using Misfits.Core;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>Whose skill an item for no single skill is for.</summary>
public enum Which { Picked, Main, Random }

/// <summary>What is used on somebody who is here.</summary>
public abstract record UseOnSomebody : Use
{
    /// <summary>Afterwards they are somebody a little different. Learning and getting well change nobody.</summary>
    public virtual bool ChangesThem => true;

    /// <summary>Captives too. Most is only for mercs and thralls.</summary>
    public bool AlsoCaptives { get; init; }

    public sealed override IEnumerable<UseTarget> Targets(Reading reading, Item item) => reading.Here().SelectMany(unit => TargetsAt(reading, item, unit));

    public sealed override Refusal? WhyNot(Reading reading, Item item, UseTarget on) => on is not AtUnit at ? Refusal.Because("items/not-on-this")
        : reading.WhyNotHere(at.Unit) is { } gone ? gone
        : !AlsoCaptives && reading.Unit(at.Unit).Standing == Standing.Captive ? Refusal.Because("items/not-on-captives")
        : WhyNotThem(reading, item, at);

    public sealed override IEnumerable<May> MayCome(Reading reading, Item item, UseTarget on) => MayComeOf(reading, item, (AtUnit)on);

    public sealed override void Run(Change change, Dice dice, Item item, UseTarget on) => RunOn(change, dice, item, (AtUnit)on);

    protected virtual IEnumerable<AtUnit> TargetsAt(Reading reading, Item item, Id<Unit> unit) => [new(unit)];
    protected abstract Refusal? WhyNotThem(Reading reading, Item item, AtUnit at);
    protected abstract IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at);
    protected abstract void RunOn(Change change, Dice dice, Item item, AtUnit at);

    /// <summary>One of these, each equally likely.</summary>
    protected static IEnumerable<May> OneOf<T>(IReadOnlyCollection<T> all, Func<T, Line> what, Func<May, T, May> about) => all.Select(one => about(new(what(one), Part(all.Count)), one));

    protected static Share Part(int of) => new(Rounding.Divide(Share.Whole, of));

    protected static Said Say(Star star) => star.ToString();
}

/// <summary>What touches one skill of somebody: the item's own, their main one, or one the player picks.</summary>
public abstract record UseOnSkill(Which Which) : UseOnSomebody
{
    protected sealed override IEnumerable<AtUnit> TargetsAt(Reading reading, Item item, Id<Unit> unit) =>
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
        yield return Becomes(new(has.Halves + 1), Share.All - Fails);
        if (Fails == Share.None) yield break;
        yield return Becomes(has > reading.Def(skill).LeastStar ? new(has.Halves - 1) : has, Fails) with { IsLoss = true };

        May Becomes(Star star, Share chance)
        {
            Line what = star == has ? Line.Of("items/star-stays", ("skill", reading.NameOf(skill)), ("star", Say(has)))
                : Line.Of("items/star-becomes", ("skill", reading.NameOf(skill)), ("from", Say(has)), ("to", Say(star)));
            return new(what, chance) { Skill = skill, From = has, To = star };
        }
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
    public override bool ChangesThem => false;

    protected override Refusal? WhyNotSkill(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill) =>
        Learned(reading, item, unit, skill).Counted == Amount.Zero ? Refusal.Because("items/learns-nothing", ("who", new Somebody(unit))) : null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at) =>
        SkillOf(reading, item, at) is { } one ? [new(Learns(reading, item, at.Unit, one), Share.All) { Skill = one }]
            : OneOf([.. reading.SkillsOf(at.Unit).Keys], skill => Learns(reading, item, at.Unit, skill), (may, skill) => may with { Skill = skill });

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) =>
        change.GiveXp(at.Unit, SkillOf(change.Now, item, at) ?? dice.Pick([.. change.Now.SkillsOf(at.Unit).Keys]), change.Now.WorthOf(item), Teacher.Item);

    private static Line Learns(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill)
    {
        Learned learned = Learned(reading, item, unit, skill);
        int before = reading.SkillsOf(unit)[skill].Level, level = learned.Skill!.Level;
        return level > before ? Line.Of("items/level-becomes", ("skill", reading.NameOf(skill)), ("from", Amount.Of(before)), ("to", Amount.Of(level)))
            : Line.Of("items/xp-more", ("skill", reading.NameOf(skill)), ("xp", learned.Counted));
    }

    private static Learned Learned(Reading reading, Item item, Id<Unit> unit, Key<Skill> skill) => reading.WouldLearn(unit, skill, reading.WorthOf(item), Teacher.Item);
}
