using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>What an item is used on. Whoever adds a use for something else adds the way to point at it.</summary>
public abstract record UseTarget;

/// <param name="Skill">Which of theirs, where the player picks.</param>
/// <param name="Wound">Which of theirs, for what heals one.</param>
public sealed record AtUnit(Id<Unit> Unit, Key<Skill>? Skill = null, Id<Injury>? Wound = null) : UseTarget;

/// <summary>Something that can come of a use, and how surely.</summary>
public sealed record May(Line What, Share Chance)
{
    /// <summary>The skill or the attribute it is about, if it is about one.</summary>
    public Key<Skill>? Skill { get; init; }
    public Key<AttributeKind>? Attribute { get; init; }
    /// <summary>The stars of the skill before and after. Of one that is learned only after, and then it is the least.</summary>
    public Star? From { get; init; }
    public Star? To { get; init; }
    /// <summary>Nobody would wish for it.</summary>
    public bool IsLoss { get; init; }
}

/// <summary>
/// What an item does, written in content with its numbers. It says itself on whom it can be used, why not, and what can come of it, so the
/// inventory runs one without knowing what it does.
/// </summary>
public abstract record Use
{
    /// <summary>The page where it is used is there.</summary>
    public virtual bool IsOpen(Reading reading) => reading.Able<OpensInventory>().Count > 0;

    /// <summary>All it could be pointed at, also where it is of no use, so that the page can say why.</summary>
    public abstract IEnumerable<UseTarget> Targets(Reading reading, Item item);

    public abstract Refusal? WhyNot(Reading reading, Item item, UseTarget on);

    /// <summary>Everything that can come of it. Asked only where it can be used.</summary>
    public abstract IEnumerable<May> MayCome(Reading reading, Item item, UseTarget on);

    public abstract void Run(Change change, Dice dice, Item item, UseTarget on);

    /// <summary>For a kind that names a skill: whether one of so many stars makes sense for this one.</summary>
    public virtual bool IsFor(Skill skill, Star? star) => true;
}
