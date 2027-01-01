using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What the squad tries its skills at. Whether anybody of ours could pass is never asked.</summary>
/// <param name="fights">In the whole quest.</param>
internal sealed class Checks(Reading reading, Draft card, IRooms rooms, int fights)
{
    private static readonly Seq<Holds> Mild = [Holds.Healing, Holds.Hurt, Holds.Strength, Holds.Weakness];

    private readonly QuestNumbers _numbers = reading.The<QuestNumbers>();
    private readonly Dice _dice = card.Dice;
    private readonly List<string> _usedCurios = [];
    private readonly List<Holds> _usedHazards = [];
    private readonly List<Key<Skill>> _usedSkills = [];

    public IRooms Rooms { get; } = rooms;

    /// <summary>Of each fight: what a check can win or save there, the foes have more.</summary>
    public Share[] FoeHp { get; } = [.. Enumerable.Repeat(Share.All, fights)];

    public CheckRoom ForPrize(Loot prize)
    {
        Holds holds = prize switch
        {
            HoldingLoot { What: var what } => what == Holdings.Gold ? Holds.Gold : Holds.Goods,
            ItemLoot => Holds.Item,
            CoveredLoot covered => covered.Find.Kind switch { FindKind.Recruit => Holds.Recruit, FindKind.Captive => Holds.Captive, FindKind.Relic => Holds.Relic, _ => Holds.Chest },
            _ => throw new ArgumentOutOfRangeException(nameof(prize)),
        };
        // Somebody the player doesn't want to see guards nothing: then it lies where gold would.
        if (!CanBe(holds)) holds = Holds.Gold;
        (Curio curio, string who, Key<Skill> skill) = Stand(holds);
        return new PrizeRoom(Rooms.ForCurio(curio)!, who, skill, prize);
    }

    /// <param name="before">The number of the fight before it. The next one is the one it can change.</param>
    public CheckRoom Hazard(int before)
    {
        Holds hazard = Throw(before);
        _usedHazards.Add(hazard);
        (Curio curio, string who, Key<Skill> skill) = Stand(hazard);
        return new HazardRoom(Rooms.ForCurio(curio)!, who, skill, hazard, SizeOf(hazard, before));
    }

    private Holds Throw(int before)
    {
        Seq<Holds> mild = Mild.Where(one => CanBe(one) && (one != Holds.Healing || before > 0)).ToSeq();
        Share thrown = new(_dice.Below(Share.Whole)), gates = card.Shape.HasGates ? _numbers.Gates : Share.None;
        Holds? grave = thrown < gates ? Holds.Gate : thrown < gates + _numbers.Wounds ? Holds.Wound : null;
        if (grave is { } one && CanBe(one)) return one;
        return mild.Count > 0 ? _dice.Pick(mild) : WhatIsLeft(before);
    }

    /// <summary>The checks before it took the rooms of all that is mild. Rather somebody the player would not see than no check at all.</summary>
    private Holds WhatIsLeft(int before)
    {
        Seq<Holds> all = [Holds.Wound, .. card.Shape.HasGates ? [Holds.Gate] : Array.Empty<Holds>(), .. Mild.Where(one => one != Holds.Healing || before > 0)];
        return all.Where(CanBe).Concat(all.Where(one => !_usedHazards.Contains(one) && Free(one).Any())).Concat(all.Where(one => Free(one).Any())).First();
    }

    /// <summary>Not twice in a quest, and only where the curio may be seen and has a room.</summary>
    private bool CanBe(Holds holds) => !_usedHazards.Contains(holds) && CuriosWith(holds).Any();

    private IEnumerable<Curio> CuriosWith(Holds holds) => Free(holds).Where(curio => WhoStands(curio).Count > 0);

    private IEnumerable<Curio> Free(Holds holds) => card.Place.Curios.Where(curio => curio.Holds.Contains(holds) && !_usedCurios.Contains(curio.Key) && Rooms.HasRoomFor(curio));

    private (Curio Curio, string Who, Key<Skill> Skill) Stand(Holds holds)
    {
        Key<Skill>? asked = card.Wish.Odd?.Skill is { } needed && _dice.Chance(_numbers.OddAsks) ? needed : null;
        // Where there is nobody else, somebody stands there whom the player would rather not see.
        Curio[] all = CuriosWith(holds).ToArray() is { Length: > 0 } seen ? seen : [.. Free(holds)], fitting = [.. all.Where(curio => curio.Skills.Any(way => way.Skill == asked))];
        Curio curio = _dice.Pick(fitting.Length > 0 ? fitting : all);
        _usedCurios.Add(curio.Key);
        Key<Skill> skill = asked ?? SkillFor(curio);
        _usedSkills.Add(skill);
        return (curio, WhoStands(curio) is { Count: > 0 } who ? _dice.Pick(who) : curio.Key, skill);
    }

    /// <summary>One the quest hasn't asked for yet, and rather one the client leans to.</summary>
    private Key<Skill> SkillFor(Curio curio)
    {
        Key<Skill>[] all = [.. curio.Skills.Select(way => way.Skill)], fresh = [.. all.Except(_usedSkills)];
        return _dice.Pick(fresh.Length > 0 ? fresh : all, skill => card.Wish.Skills.Contains(skill) ? _numbers.AskedSkill : 1);
    }

    /// <summary>The curio itself and who may stand there instead, of the sexes the player wants to see.</summary>
    private Seq<string> WhoStands(Curio curio)
    {
        if (curio.Voice is not { Gender: var gender }) return [curio.Key];
        Seq<Gender> shown = reading.ShownPeople();
        return [.. shown.Contains(gender) ? [curio.Key] : Array.Empty<string>(), .. curio.Other is { } other && shown.Any(one => one != gender) ? new[] { other } : []];
    }

    /// <summary>What it can win or take in the last fight matters as much as in any other, so there it is smaller.</summary>
    private Share SizeOf(Holds hazard, int before)
    {
        if (hazard is Holds.Gate or Holds.Wound) return Share.None;
        Share size = card.Shape.Hazards.Throw(_dice);
        if (hazard is Holds.Strength or Holds.Weakness && before + 1 == fights) size = reading.InLastFight(size, card.Size, fights);
        if (hazard == Holds.Healing) FoeHp[before - 1] *= Share.All + size;
        if (hazard == Holds.Strength) FoeHp[before] *= Share.All + size;
        return size;
    }
}
