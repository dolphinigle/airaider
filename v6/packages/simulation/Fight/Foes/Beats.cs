using Misfits.Core;

namespace Misfits.Fight;

/// <summary>
/// What blow by blow differs from harm done all the time: ours begin late and a foe early, and whoever falls has just acted or was just about to.
/// Each is an average over all a fight's own timing allows, for an ordinary squad that acts at the usual pace.
/// </summary>
internal static class Beats
{
    /// <summary>The acts to average over: past the first few it repeats itself.</summary>
    private const int FirstOfOurs = 4, FirstOfTheirs = 8, Acts = 12;

    /// <summary>A foe with this cooldown does harm for its life and so much longer.</summary>
    private static readonly Derived<Time, Unrounded> Leads = new("foes' leads", Lead);
    /// <summary>One of ours, felled by a foe with this cooldown, did harm for so much less than their life.</summary>
    private static readonly Derived<Time, Unrounded> Losses = new("losses of the fallen", Loss);

    public static Unrounded LeadOf(this Reading reading, Time cooldown) => reading.Get(Leads, cooldown);
    public static Unrounded LossTo(this Reading reading, Time cooldown) => reading.Get(Losses, cooldown);

    /// <summary>An ordinary one of ours begins so much later than halfway to their next act.</summary>
    public static Time LateStart(this FightNumbers numbers) => FirstOfOursAt(numbers) - numbers.Cooldown * Share.Percent(50);

    private static Time FirstOfOursAt(FightNumbers numbers) => (numbers.Cooldown * numbers.Opening).UpTo(numbers.Beat);

    private static Unrounded Lead(Reading reading, Time cooldown)
    {
        FightNumbers numbers = reading.The<FightNumbers>();
        long together = 0;
        int longest = (cooldown * numbers.Opening).Milliseconds;
        for (int first = 1; first <= longest; first++)
            for (int act = FirstOfOurs; act < FirstOfOurs + Acts; act++)
            {
                // It falls to an act of ours, and in that moment ours act before it.
                int falls = FirstOfOursAt(numbers).Milliseconds + act * numbers.Cooldown.Milliseconds;
                int itsActs = (falls - numbers.Beat.Milliseconds - first) / cooldown.Milliseconds + 1;
                together += itsActs * (long)cooldown.Milliseconds - falls;
            }
        return Seconds(together, longest);
    }

    private static Unrounded Loss(Reading reading, Time cooldown)
    {
        FightNumbers numbers = reading.The<FightNumbers>();
        long together = 0;
        int longest = (cooldown * numbers.Opening).Milliseconds, ours = numbers.Cooldown.Milliseconds;
        for (int first = 1; first <= longest; first++)
            for (int act = FirstOfTheirs; act < FirstOfTheirs + Acts; act++)
            {
                Time falls = new Time(first + act * cooldown.Milliseconds).UpTo(numbers.Beat);
                int since = (falls - FirstOfOursAt(numbers)).Milliseconds, ourActs = since < 0 ? 0 : since / ours + 1;
                together += (falls - numbers.LateStart()).Milliseconds - ourActs * (long)ours;
            }
        return Seconds(together, longest);
    }

    private static Unrounded Seconds(long together, int firsts) => Unrounded.Of(together).Times(1, (long)firsts * Acts * Time.OfSeconds(1).Milliseconds);
}
