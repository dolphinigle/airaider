using Misfits.Core;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>What a card of the board means to us beside its loot, and what comes of it once the card is gone.</summary>
public static class Threats
{
    /// <summary>None: it is a quest like any other.</summary>
    public static Threat? ThreatOf(this Reading reading, Id<Quest> quest) => reading.Row(EventState.Threats.Table, quest);

    internal static void Come(Change change)
    {
        Raids.Come(change);
        Raids.Collect(change);
        Escapes.Run(change);
        Raids.Warn(change);
    }

    internal static void Add(Registry to)
    {
        Escapes.Add(to);
        to.Hear<QuestGone>((change, gone) => Settle(change, gone.Quest, gone.How));
        // Whoever is gone for good needs nobody to look for them.
        to.Hear<UnitLeft>((change, left) =>
        {
            foreach ((Id<Quest> card, Threat threat) in change.Now.Of(EventState.Threats.Table))
                if (threat == new Runaway(left.Unit)) change.RemoveCard(card);
        });
    }

    private static void Settle(Change change, Quest quest, Ending how)
    {
        if (change.Now.ThreatOf(quest.Id) is not { } threat) return;
        change.Drop(EventState.Threats, quest.Id);
        switch (threat)
        {
            case Runaway { Unit: var unit } when !change.Now.IsHere(unit): break;
            case Runaway { Unit: var unit } when how == Ending.Won:
                change.EndDuty(unit);
                change.Tell(new UnitCaughtAgain(unit));
                break;
            case Runaway { Unit: var unit }: change.Leave(unit, Departure.Escaped); break;
            case Raiders raiders when how != Ending.Won: change.Tell(new FortFell(raiders.By, Raids.Takes(change.Now, quest))); break;
            case Collectors collectors when how != Ending.Won: change.Tell(new FortFell(change.Now.Def(collectors.Of).AsEnemies, Raids.Takes(change.Now, quest))); break;
        }
    }
}
