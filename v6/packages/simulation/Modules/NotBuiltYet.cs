using Misfits.Core;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>
/// Words that content already uses and whose systems are still to be built, so that every row can be checked today. Each goes from here when its
/// system comes: the registry refuses a word that is there twice.
/// </summary>
internal sealed class NotBuiltYet : Module
{
    public override void Add(Registry to)
    {
        to.Condition<FoodLastsTheWinter>((_, _, _) => false);
        to.Condition<NobodyHungryAllWinter>((_, _, _) => false);

        // Records knows what they lived through; until then a letter tells no memory.
        to.Hear<LeavingSet>((change, leaving) =>
        {
            if (leaving.By == Departure.Retired) change.WriteEpilogue(leaving.Unit, []);
        });
    }
}
