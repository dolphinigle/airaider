using System.Text;
using Misfits.Content;
using Misfits.Core;

namespace Misfits.Game.Kit;

/// <summary>Turns lines into the words the player reads.</summary>
public sealed class Phrasebook(Teller teller, bool isStretched = false)
{
    /// <summary>
    /// A made-up language, half as long again as English and with a mark on every vowel: whatever has no room for it here has none for German or Vietnamese,
    /// and whatever stays plain English is written into the code.
    /// </summary>
    public bool IsStretched => isStretched;

    /// <summary>The open game, for lines that name something in it. Null before one is open.</summary>
    public Reading? Game { get; set; }

    public string Say(Line line)
    {
        string said = Game is { } game ? teller.Tell(game, line) : teller.Tell(line);
        return isStretched ? Stretch(said) : said;
    }

    /// <summary>Words that were said before: a title, a name.</summary>
    public string Said(Said said) => said is Phrase phrase ? Say(phrase.Line) : Say(Line.Of("kit/name", ("name", said)));

    internal static string Stretch(string text)
    {
        StringBuilder longer = new();
        foreach (string word in text.Split(' '))
        {
            if (longer.Length > 0) longer.Append(' ');
            int letters = word.Count(char.IsLetter), end = 1 + word.AsSpan().LastIndexOfAnyExceptInRange('!', '?'); // before a full stop or a question mark
            foreach (char letter in word.AsSpan(0, end)) longer.Append("aeiouAEIOU".IndexOf(letter) is var at and >= 0 ? "äéïôûÄÉÏÔÛ"[at] : letter);
            longer.Append("enschaftlich".AsSpan(0, Math.Min(12, (letters + 1) / 2))).Append(word.AsSpan(end));
        }
        return longer.ToString();
    }
}
