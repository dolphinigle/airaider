using Misfits.Core;
using Misfits.Factions;

namespace Misfits.Content;

/// <summary>What an envoy greets us with when the page of their faction is opened. Which of the lines it is, is no matter of the rules.</summary>
public sealed class EnvoyWords(string contentFolder, string language)
{
    internal const string Greetings = "factions/greetings";

    private readonly BigWords _words = new(contentFolder, language);

    /// <summary>All that such a faction may say to us now. The better they like us, the warmer.</summary>
    public Seq<string> GreetingsOf(Reading reading, Key<Faction> faction) => (_words.Find<string[]>($"{Greetings}/{faction}", reading.StepOf(faction).Key.Name) ?? []).ToSeq();
}
