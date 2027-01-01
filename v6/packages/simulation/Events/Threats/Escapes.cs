using Misfits.Calendar;
using Misfits.Core;
using Misfits.Items;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>Now and then somebody we hold runs away. Whoever follows in time brings them back.</summary>
internal static class Escapes
{
    public static void Add(Registry to) => to.Forbid<UseItem>((reading, use) => use.On is AtUnit on ? reading.WhyOnTheRun(on.Unit) : null);

    public static void Run(Change change)
    {
        EscapeNumbers numbers = change.Now.The<EventNumbers>().Escapes;
        int week = change.Now.Week();
        if (change.Now.BestTier().Order < change.Now.Def(change.Now.The<EventNumbers>().RandomFrom).Order || week <= QuietUntil(change.Now)) return;
        Dice dice = change.Dice("escape", week);
        Id<Unit>[] held = [.. change.Now.Captives().Concat(change.Now.Thralls()).Where(unit => change.Now.IsHere(unit) && change.Now.WhyOnTheRun(unit) is null).Order()];
        if (held.Length == 0 || dice.Below(numbers.OneIn) != 0) return;
        Id<Unit> unit = dice.Pick(held);
        Id<Quest> card = change.AddCard(new(Origin.Outside, numbers.Weeks) { AtMost = numbers.AtMost });
        change.Set(EventState.Clocks, change.Now.Of(EventState.Clocks.Part) with { LastEscape = week });
        change.Put(EventState.Threats, card, new Runaway(unit));
        change.SetDuty(unit, new(DutyKind.Escaped));
        change.Tell(new UnitRanAway(unit, card));
    }

    /// <summary>The last week in which surely nobody runs. Before anybody ever ran there is none.</summary>
    private static int QuietUntil(Reading reading) => reading.Of(EventState.Clocks.Part).LastEscape is { } last
        ? last + (int)(reading.Raise(EventsModule.EscapeGap, reading.The<EventNumbers>().Escapes.Gap).Total.Hundredths / Amount.Of(1).Hundredths) : 0;
}
