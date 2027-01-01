using Misfits.Content;
using Misfits.Core;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>The first thing somebody says to us.</summary>
/// <param name="Voice">None: nobody has recorded them.</param>
/// <param name="Clip">How it sounds.</param>
internal sealed record Greeting(string Says, string? Voice, string? Clip)
{
    private static readonly Key<Moment> Hello = new("skill/greeting");

    /// <summary>Of all who are uncovered together. Whose lines they are is asked of the game at once; what is returned takes them from the disk, and may do it beside the game.</summary>
    public static Func<Dictionary<Id<Unit>, Greeting>> Of(Reading reading, PeopleWords words, RevealView reveal)
    {
        (Id<Unit> Unit, Func<Greeting?> Says)[] all = [.. reveal.Finds.OfType<PersonRevealed>().Select(person => (person.Who.Unit, Of(reading, words, person.Who)))];
        return () => all.Select(one => (one.Unit, Says: one.Says())).Where(one => one.Says is not null).ToDictionary(one => one.Unit, one => one.Says!);
    }

    /// <summary>The same of one person. They say it again when they wait for a word.</summary>
    public static Func<Greeting?> Of(Reading reading, PeopleWords words, PersonView who)
    {
        string? voice = reading.Unit(who.Unit).Voice?.Name;
        Func<SpokenLine?> says = LineOf(reading, words, who);
        return () => says() is { } line ? new Greeting(line.Says, voice, line.Expression?.Name) : null;
    }

    private static Func<SpokenLine?> LineOf(Reading reading, PeopleWords words, PersonView who)
    {
        // A fighter's line is for the way they fight.
        string does = reading.AttackOf(who.Unit).Style?.Name ?? who.Skills[0].Skill.Name;
        if (who.Standing == Units.Standing.Captive)
        {
            Key<Disposition> disposition = reading.DispositionOf(who.Unit);
            return () => words.CaptiveSays(disposition, who.Gender, does);
        }
        Moment moment = reading.Def(Hello);
        Func<Seq<SpokenLine>> lines = words.LinesFor(reading, who.Unit, moment, does);
        return () => lines() is { Count: > 0 } some ? some[(int)(who.Unit.Number % some.Count)] with { } : null;
    }
}
