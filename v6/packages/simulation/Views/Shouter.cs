using Misfits.Core;
using Misfits.Factions;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Who of the planned squad shouts something as it is sent (D-1103 points 4333, 4339), and the moments their line could be of. It is only heard: nothing in the game knows of it.</summary>
public sealed record Shouter(Id<Unit> By, Seq<Key<Moment>> Moments)
{
    /// <summary>Whoever it is for or against speaks up. Else anybody, about the quest or themselves on it.</summary>
    /// <param name="number">By it one of them is picked, each as often as any other.</param>
    /// <returns>None: nobody is planned.</returns>
    public static Shouter? Of(Reading reading, int number)
    {
        Plan plan = reading.PlanNow();
        if (plan.Quest is not { } quest || plan.Squad.Count == 0) return null;
        Seq<Id<Unit>> squad = plan.Squad.Select(goer => goer.Unit).ToSeq();
        if (reading.WhoSpeaksUp(quest, squad) is var (unit, says)) return new(unit, [says]);
        Id<Unit> by = squad[number % squad.Count];
        return new(by, reading.ShoutsOf(by));
    }
}
