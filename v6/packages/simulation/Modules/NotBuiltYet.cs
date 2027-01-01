using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>
/// Words that content already uses and whose systems are still to be built, so that every row can be checked today. Each goes from here when its
/// system comes: the registry refuses a word that is there twice.
/// </summary>
internal sealed class NotBuiltYet : Module
{
    private static readonly string[] Numbers =
        ["EscapeGap"];

    public override void Add(Registry to)
    {
        foreach (string name in Numbers) Number(name);

        to.Says<GivesPrestige>();
        to.Says<EarnsPrestige>();
        to.Condition<TierAtLeast>((_, _, _) => false);
        to.Condition<OwnBonusAtLeast>((_, _, _) => false);
        to.Fact<UnitCaughtAgain>();
        to.Condition<FoodLastsTheWinter>((_, _, _) => false);
        to.Condition<NobodyHungryAllWinter>((_, _, _) => false);

        // Records knows what they lived through; until then a letter tells no memory.
        to.Hear<LeavingSet>((change, leaving) =>
        {
            if (leaving.By == Departure.Retired) change.WriteEpilogue(leaving.Unit, []);
        });

        // Events tells of these, and brings them; until then they come as the week turns.
        to.Hear<WeekTurned>((change, _) => change.Unseen(unseen =>
        {
            foreach ((Key<Faction> faction, FirstTime what) in unseen.Now.FirstsWaiting()) unseen.GiveFirst(faction, what);
            foreach (Relation relation in unseen.Now.Relations())
                if (relation.Stage == RelationStage.Due) unseen.BeginRelation(relation.Id);
                else if (relation.Stage == RelationStage.Ending) unseen.EndRelation(relation.Id);
        }));

        void Number(string name) => to.Stat(new Stat<string, Amount>(name, (_, _) => []));
    }
}
