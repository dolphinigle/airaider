using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>
/// The company a new game begins with, until NewGame lets the player make their own (7.1): the first buildings, the player's own person, who is sure to
/// fight well, and the first stores (docs/design/v6-modules/NewGame.md, "The start of the mercenary company").
/// </summary>
public sealed record BeginCompany : Command;

internal sealed class FirstCompany : Module
{
    private static readonly Seq<Key<BuildingKind>> Buildings = [new("dormitory"), new("gate")];
    private static readonly Seq<Key<BuildingKind>> InTheFirstWeek = [new("war-room")];
    /// <summary>Until D-1103 point 4406 these stood there from the start. They are given what these cost, so that they are as rich afterwards as the balance has them.</summary>
    private static readonly Seq<Key<BuildingKind>> BuiltFirst = [new("work-yard"), new("war-room")];
    private static readonly Seq<(Holding What, int HowMuch)> Stores =
        [(Holdings.Gold, 200), (Holdings.Of(new Key<Good>("vegetables")), 35), (Holdings.Of(new Key<Good>("water")), 25), (Holdings.Of(new Key<Good>("wood")), 30), (Holdings.Of(new Key<Good>("clay")), 10)];
    private static readonly Key<Skill> Spirit = new("spirit");
    private static readonly Key<Strength> Surely = new("guaranteed");
    private static readonly Star Well = Star.Of(4);

    public override void Add(Registry to)
    {
        to.Hear<WeekTurned>((change, _) => change.BuildAnything());
        to.Command<BeginCompany>(
        (reading, _) => reading.Buildings().Any() ? Refusal.Because("session/company-is-there") : null,
        (change, _) =>
        {
            change.Found(Buildings);
            change.BuildOnly(InTheFirstWeek);
            change.SettleAt(change.Dice("where the fort stands").Pick([.. change.Now.Defs<Place>().Select(place => place.Key).Where(place => change.Now.CantSettle(place) is null)]));
            foreach ((Holding what, int howMuch) in Stores) change.SetHeld(what, Amount.Of(howMuch));
            foreach ((Holding what, Amount howMuch) in BuiltFirst.SelectMany(building => change.Now.Def(building).Build.Pays)) change.SetHeld(what, change.Now.Held(what) + howMuch);
            Skill[] fights = [.. change.Now.Defs<Skill>().Where(skill => skill.Group == SkillGroup.Combat && skill.Key != Spirit)];
            Skill best = fights[change.Dice("the first merc's skill").Below(fights.Length)];
            change.Join(change.Make(new(Standing.Merc, Line.Of("session/founded")) { WeKnowTheRest = true, Leans = [new SkillLean(Surely, best.Key, Well)] }), Standing.Merc, Arrival.Start);
            change.BeginGoals([]);
            change.Step(QuestsModule.DealFirstBoard);
        }, throwsDice: true);
    }
}
