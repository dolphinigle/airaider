using Misfits.Core;

namespace Misfits.Units;

public sealed record UnitJoined(Id<Unit> Unit, Standing As, Arrival From) : Fact;

/// <param name="Was">What they were until then.</param>
public sealed record UnitLeft(Id<Unit> Unit, Standing Was, Departure By) : Fact;

public sealed record StandingChanged(Id<Unit> Unit, Standing From, Standing To) : Fact;

/// <summary>They will leave at the end of the week.</summary>
public sealed record LeavingSet(Id<Unit> Unit, Departure By) : Fact;

/// <summary>They stay after all.</summary>
public sealed record LeavingTakenBack(Id<Unit> Unit, Departure By) : Fact;

/// <param name="Xp">What of it counted.</param>
public sealed record XpGained(Id<Unit> Unit, Key<Skill> Skill, Amount Xp, Teacher From, Unlearned Why) : Fact;

public sealed record SkillLevelRose(Id<Unit> Unit, Key<Skill> Skill, int Level) : Fact;

/// <summary>A skill is higher now than any of theirs was.</summary>
public sealed record LevelRose(Id<Unit> Unit, int Level) : Fact;

public sealed record StarChanged(Id<Unit> Unit, Key<Skill> Skill, Star From, Star To) : Fact;

public sealed record SkillAdded(Id<Unit> Unit, Key<Skill> Skill, Star Star) : Fact;

public sealed record SkillForgotten(Id<Unit> Unit, Key<Skill> Skill) : Fact;

public sealed record AttributeMoved(Id<Unit> Unit, Key<AttributeKind> Up, Key<AttributeKind> Down) : Fact;

/// <summary>One of the two, or both: from Short to Tall.</summary>
public sealed record TraitChanged(Id<Unit> Unit, Key<Trait>? Lost, Key<Trait>? Got) : Fact;

public sealed record AttackDealt(Id<Unit> Unit) : Fact;

/// <param name="IsAtHome">By something that happened at the fort, not on a quest.</param>
public sealed record Wounded(Id<Unit> Unit, Injury Wound, bool IsAtHome = false) : Fact;

/// <summary>One wound too many: until one is treated they do nothing.</summary>
public sealed record LaidUp(Id<Unit> Unit) : Fact;

/// <param name="By">Whoever treated it; none: a potion did.</param>
public sealed record Healed(Id<Unit> Unit, Injury Wound, Id<Unit>? By) : Fact;

/// <summary>Nothing leads to them any more, and their rows are gone. Whoever keeps one of theirs drops it.</summary>
public sealed record UnitForgotten(Id<Unit> Unit) : Fact;
