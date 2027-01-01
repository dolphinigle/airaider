using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>
/// The company a new game begins with, until NewGame lets the player make their own (7.1): the four first buildings, three mercs of whom one is sure to fight
/// well, and the first stores (docs/design/v6-modules/NewGame.md, "The start of the mercenary company").
/// </summary>
public sealed record BeginCompany : Command;

internal sealed class FirstCompany : Module
{
    private const int Companions = 2;
    private static readonly Seq<Key<BuildingKind>> Buildings = [new("dormitory"), new("work-yard"), new("gate"), new("war-room")];
    private static readonly Seq<(Holding What, int HowMuch)> Stores =
        [(Holdings.Gold, 200), (Holdings.Of(new Key<Good>("vegetables")), 35), (Holdings.Of(new Key<Good>("water")), 25), (Holdings.Of(new Key<Good>("wood")), 30), (Holdings.Of(new Key<Good>("clay")), 10)];
    private static readonly Key<Skill> Spirit = new("spirit");
    private static readonly Key<Strength> Surely = new("guaranteed");
    private static readonly Star Well = Star.Of(4);

    public override void Add(Registry to) => to.Command<BeginCompany>(
        (reading, _) => reading.Buildings().Any() ? Refusal.Because("session/company-is-there") : null,
        (change, _) =>
        {
            change.Found(Buildings);
            change.SettleAt(change.Dice("where the fort stands").Pick([.. change.Now.Defs<Place>().Select(place => place.Key).Where(place => change.Now.CantSettle(place) is null)]));
            foreach ((Holding what, int howMuch) in Stores) change.SetHeld(what, Amount.Of(howMuch));
            Skill[] fights = [.. change.Now.Defs<Skill>().Where(skill => skill.Group == SkillGroup.Combat && skill.Key != Spirit)];
            Skill best = fights[change.Dice("the first merc's skill").Below(fights.Length)];
            Come(new SkillLean(Surely, best.Key, Well));
            for (int companion = 0; companion < Companions; companion++) Come();
            change.BeginGoals([]);

            void Come(params Seq<Lean> leans) => change.Join(change.Make(new(Standing.Merc, Line.Of("session/founded")) { WeKnowTheRest = true, Leans = leans }), Standing.Merc, Arrival.Start);
        }, throwsDice: true);
}
