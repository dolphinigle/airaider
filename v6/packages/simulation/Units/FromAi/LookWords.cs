using System.Globalization;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody looks like, to be drawn from: the lines of the portrait and of the four faces, and the three colours.</summary>
/// <param name="Given">What the player wrote of it. The rest goes with that.</param>
/// <param name="ThenDraw">The portrait is drawn from it at once.</param>
public sealed record LookWordsDealt(Described Who, Seq<Written> Given, Seq<NamedColour> Colours, Wanted Wanted, bool WantsColours, bool ThenDraw) : AboutOne(Who)
{
    private const string OfColours = "colours";
    private const int LettersOfAColour = 40;

    public override AskSwitch Switch => AskSwitch.Button;

    public override IEnumerable<Field> Form() => [.. Wanted.Form(), .. WantsColours ? [Field.Each(OfColours, Look.ManyColours, colour => ColourIn(colour) is null ? null : colour)] : Array.Empty<Field>()];

    internal override void Take(Change change, Id<Unit> unit, Request answered)
    {
        Wanted.Take(change, unit, answered);
        if (answered.AnswerTo(OfColours) is { } colours) change.Write(unit, colours.Select(colour => ColourIn(colour)!).ToSeq(), Writer.Ai);
        if (ThenDraw && Drawing.WhyNoPortrait(change.Now, unit) is null) Drawing.AskPortrait(change, unit);
    }

    /// <summary>"Deep teal #1f6f6b".</summary>
    private static NamedColour? ColourIn(string text)
    {
        if (text.Trim() is not { Length: <= LettersOfAColour } said || said.LastIndexOf(' ') is not (> 0 and var space)) return null;
        NamedColour colour = new(said[..space].Trim(), said[(space + 1)..].ToLower(CultureInfo.InvariantCulture));
        return Look.IsColour(colour.Code) && !colour.Name.Contains('#') ? colour : null;
    }
}
