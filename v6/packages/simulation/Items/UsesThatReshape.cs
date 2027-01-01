using Misfits.Core;
using Misfits.Units;

namespace Misfits.Items;

/// <param name="FewerThan">Only for who has fewer of this group.</param>
public sealed record SkillsToLearn(SkillGroup Group, int FewerThan);

/// <summary>A skill they lack, each equally likely, with stars from the item's own up.</summary>
public sealed record TeachesSkill(Seq<SkillsToLearn> From) : UseOnSomebody
{
    /// <summary>Another of theirs goes for it, if there is one that can.</summary>
    public bool LosesOne { get; init; }

    protected override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at) =>
        CanLearn(reading, at.Unit).Length > 0 ? null : Refusal.Because("items/knows-enough", ("who", new Somebody(at.Unit)));

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at)
    {
        IEnumerable<May> learns = OneOf(CanLearn(reading, at.Unit), skill => Line.Of("items/learns", ("skill", reading.NameOf(skill.Key)), ("star", Say(LeastOf(skill)))), (may, skill) => may with { Skill = skill.Key, To = LeastOf(skill) });
        return LosesOne ? learns.Concat(MakesForget.Forgets(reading, at.Unit)) : learns;

        Star LeastOf(Skill skill) => skill.LeastStar > item.Star!.Value ? skill.LeastStar : item.Star.Value;
    }

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at)
    {
        Skill learned = dice.Pick(CanLearn(change.Now, at.Unit));
        if (LosesOne && change.Now.CanForget(at.Unit) is { Count: > 0 } can) change.ForgetSkill(at.Unit, dice.Pick(can));
        change.AddSkill(dice, at.Unit, learned.Key, item.Star!.Value);
    }

    private Skill[] CanLearn(Reading reading, Id<Unit> unit)
    {
        Skill[] has = [.. reading.SkillsOf(unit).Keys.Select(reading.Def)];
        HashSet<SkillGroup> open = [.. From.Where(from => has.Count(skill => skill.Group == from.Group) < from.FewerThan).Select(from => from.Group)];
        return [.. reading.Defs<Skill>().Where(skill => open.Contains(skill.Group) && !has.Contains(skill))];
    }
}

/// <summary>A skill at random goes for good. Never the main one, never one that everybody has.</summary>
/// <param name="Needs">Only who has so many skills ...</param>
/// <param name="AtLeast">... of so many stars.</param>
public sealed record MakesForget(int Needs, Star AtLeast) : UseOnSomebody
{
    public static IEnumerable<May> Forgets(Reading reading, Id<Unit> unit) => OneOf(reading.CanForget(unit), skill => Line.Of("items/forgets", ("skill", reading.NameOf(skill))), (may, skill) => may with { Skill = skill, IsLoss = true });

    protected override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at) =>
        reading.SkillsOf(at.Unit).Values.Count(skill => skill.Star >= AtLeast) < Needs || reading.CanForget(at.Unit).Count == 0
            ? Refusal.Because("items/too-few-skills", ("needs", Amount.Of(Needs)), ("star", Say(AtLeast))) : null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at) => Forgets(reading, at.Unit);

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) => change.ForgetSkill(at.Unit, dice.Pick(change.Now.CanForget(at.Unit)));
}

/// <summary>One attribute a point up, another a point down.</summary>
public sealed record TradesAttributes : UseOnSomebody
{
    protected override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at) => reading.OddsToMove(at.Unit).Count == 0 ? Refusal.Because("items/no-attribute-to-trade", ("who", new Somebody(at.Unit))) : null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at)
    {
        Seq<AttributeOdds> odds = reading.OddsToMove(at.Unit);
        return odds.Select(one => new May(Line.Of("items/attribute-up", ("attribute", reading.NameOf(one.Attribute))), one.Up) { Attribute = one.Attribute })
            .Concat(odds.Select(one => new May(Line.Of("items/attribute-down", ("attribute", reading.NameOf(one.Attribute))), one.Down) { Attribute = one.Attribute, IsLoss = true }))
            .Where(may => may.Chance > Share.None);
    }

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) => change.MoveAttribute(dice, at.Unit);
}

/// <summary>One wound of no more stars than the item has is gone.</summary>
public sealed record HealsWound : UseOnSomebody
{
    public override bool ChangesThem => false;

    protected override IEnumerable<AtUnit> TargetsAt(Reading reading, Item item, Id<Unit> unit) =>
        reading.WoundsOf(unit) is { Count: > 0 } wounds ? wounds.Select(wound => new AtUnit(unit, Wound: wound.Id)) : [new(unit)];

    protected override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at)
    {
        if (reading.WoundsOf(at.Unit).Count == 0) return Refusal.Because("items/not-hurt", ("who", new Somebody(at.Unit)));
        if (WoundAt(reading, at) is not { } wound) return Refusal.Because("items/pick-a-wound");
        return wound.Star > item.Star ? Refusal.Because("items/too-bad", ("star", Say(item.Star!.Value))) : null;
    }

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at) => [new(Line.Of("items/heals", ("wound", Wounds.NameOf(WoundAt(reading, at)!))), Share.All)];

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) => change.Heal(at.Wound!.Value, by: null);

    private static Injury? WoundAt(Reading reading, AtUnit at) => reading.WoundsOf(at.Unit).FirstOrDefault(wound => wound.Id == at.Wound);
}

/// <summary>Their attack is another one. How they fight stays.</summary>
public sealed record DealsAttack : UseOnSomebody
{
    protected override Refusal? WhyNotThem(Reading reading, Item item, AtUnit at) => null;

    protected override IEnumerable<May> MayComeOf(Reading reading, Item item, AtUnit at) => [new(Line.Of("items/another-attack"), Share.All)];

    protected override void RunOn(Change change, Dice dice, Item item, AtUnit at) => change.DealAttack(dice, at.Unit);
}
