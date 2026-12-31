using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A merc or a thrall leaves at the end of the week.</summary>
public sealed record Dismiss(Id<Unit> Unit) : Command;

/// <summary>A captive goes free at the end of the week.</summary>
public sealed record LetGo(Id<Unit> Unit) : Command;

/// <summary>Whoever was to leave stays, whatever the reason was.</summary>
public sealed record Stay(Id<Unit> Unit) : Command;

/// <summary>How common each orientation is among those made from now on. What isn't named is as the game has it.</summary>
public sealed record SetOrientations(ImmutableSortedDictionary<Key<Trait>, Key<Commonness>> Orientations) : Command;

/// <summary>Men, women or both in the game's pictures.</summary>
public sealed record SetShownPeople(Seq<Gender> Shown) : Command;

/// <summary>What the player may do with somebody, and when not.</summary>
internal static class Orders
{
    public static void Add(Registry to)
    {
        to.Command<Dismiss>(
            (reading, act) => CantLeave(reading, act.Unit) ?? (reading.Unit(act.Unit) switch
            {
                { Standing: Standing.Captive } => Refusal.Because("units/is-captive"),
                { IsAvatar: true } => Refusal.Because("units/is-you"),
                _ => null,
            }),
            (change, act) => change.SetLeaving(act.Unit, Departure.Dismissed));
        to.Command<LetGo>(
            (reading, act) => CantLeave(reading, act.Unit) ?? (reading.Unit(act.Unit).Standing == Standing.Captive ? null : Refusal.Because("units/no-captive")),
            (change, act) => change.SetLeaving(act.Unit, Departure.LetGo));
        to.Command<Stay>(
            (reading, act) => reading.LeavesBy(act.Unit) is null ? Refusal.Because("units/stays-anyway") : null,
            (change, act) => change.TakeLeavingBack(act.Unit));
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing switch
        {
            _ when reading.LeavesBy(unit) is not null => [new Stay(unit)],
            Standing.Merc or Standing.Thrall => [new Dismiss(unit)],
            Standing.Captive => [new LetGo(unit)],
            _ => [],
        });
        to.Command<SetOrientations>(
            (reading, set) => set.Orientations.Keys.Any(trait => reading.Def(trait).Group != TraitGroup.Orientation) ? Refusal.Because("units/no-orientation") : null,
            (change, set) => change.Set(UnitState.Settings, change.Now.Of(UnitState.Settings.Part) with { Orientations = set.Orientations }));
        to.Command<SetShownPeople>(
            (_, set) => set.Shown.Count == 0 ? Refusal.Because("units/nobody-shown") : null,
            (change, set) => change.Set(UnitState.Settings, change.Now.Of(UnitState.Settings.Part) with { Shown = set.Shown.Distinct().Order().ToSeq() }));
    }

    /// <summary>Whoever isn't here can't be ordered about, and nobody leaves twice.</summary>
    private static Refusal? CantLeave(Reading reading, Id<Unit> unit) =>
        !reading.IsHere(unit) ? Refusal.Because("units/not-here", ("who", new Somebody(unit)))
        : reading.LeavesBy(unit) is not null ? Refusal.Because("units/leaves-already", ("who", new Somebody(unit)))
        : null;
}
