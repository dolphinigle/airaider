using System.Collections.Immutable;
using Misfits.Core;
using Misfits.NewGame;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What the player has asked of this one game, as Options shows it (v6-screens.md, "Options").</summary>
/// <param name="Easier">It goes down one step at a time, and never up again. None: it can't get any easier.</param>
/// <param name="Steps">For every orientation the same, from almost none to extreme.</param>
/// <param name="Shown">Who may be in the game's pictures, one line each; the one that holds now is at ShownNow.</param>
public sealed record GameOptionsView(string Company, Line Difficulty, Lowered? Easier, Seq<OrientationRow> Orientations, Seq<Line> Steps, Seq<Line> Shown, int ShownNow, bool HasChildren);

public sealed record Lowered(Line To, LowerDifficulty Does);

/// <param name="Step">How common it is, among the steps.</param>
public sealed record OrientationRow(Key<Trait> Trait, Line Name, int Step);

public static class GameOptionsShown
{
    private static readonly Seq<(Line Says, Seq<Gender> Are)> WhoIsShown =
    [
        (Line.Of("options/shown/all"), [Gender.Man, Gender.Woman]),
        (Line.Of("options/shown/women"), [Gender.Woman]),
        (Line.Of("options/shown/men"), [Gender.Man]),
    ];

    public static GameOptionsView GameOptionsView(this Reading reading)
    {
        Seq<Commonness> steps = Steps(reading);
        GameDifficulty now = reading.GameDifficulty();
        GameDifficulty? easier = reading.Defs<GameDifficulty>().Where(one => one.Order > now.Order).MinBy(one => one.Order);
        return new(reading.CompanyName(), reading.NameOf(now.Key), easier is null ? null : new(reading.NameOf(easier.Key), new(easier.Key)),
            Orientations(reading).Select(trait => new OrientationRow(trait, reading.NameOf(trait), steps.ToList().FindIndex(step => step.Key == reading.CommonnessOf(trait)))).ToSeq(), steps.Select(step => reading.NameOf(step.Key)).ToSeq(),
            WhoIsShown.Select(one => one.Says).ToSeq(), WhoIsShown.ToList().FindIndex(one => one.Are.ToHashSet().SetEquals(reading.ShownPeople())), reading.ChildrenAreWanted());
    }

    /// <summary>One orientation gets as common as this step; the others stay. What is as the game has it isn't written down.</summary>
    /// <param name="step">From 0.</param>
    public static SetOrientations Turned(this Reading reading, Key<Trait> orientation, int step)
    {
        Seq<Commonness> steps = Steps(reading);
        return new(Orientations(reading).ToImmutableSortedDictionary(trait => trait, trait => trait == orientation ? steps[step].Key : reading.CommonnessOf(trait)).RemoveRange(
            Orientations(reading).Where(trait => trait == orientation ? steps[step].IsDefault : reading.Def(reading.CommonnessOf(trait)).IsDefault)));
    }

    /// <param name="choice">From 0, as GameOptionsView.Shown lists them.</param>
    public static SetShownPeople ShowsOnly(int choice) => new(WhoIsShown[choice].Are);

    private static Seq<Commonness> Steps(Reading reading) => reading.Defs<Commonness>().OrderBy(step => step.Order).ToSeq();

    /// <summary>The most usual one first.</summary>
    private static Seq<Key<Trait>> Orientations(Reading reading) => reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Orientation).OrderByDescending(trait => trait.Weight).Select(trait => trait.Key).ToSeq();
}
