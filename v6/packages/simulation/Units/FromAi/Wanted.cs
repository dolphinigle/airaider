using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

public sealed record WantedText(Key<OwnText> Text, int MostLetters);

public sealed record WantedLines(Key<Moment> Moment, int Most, int MostLetters);

/// <summary>What the AI is to write about somebody: never what the player has written themselves. Each stands in the answer under its own key.</summary>
public sealed record Wanted(Seq<WantedText> Texts, Seq<WantedLines> Lines)
{
    /// <param name="speaksAs">Whose lines are wanted, a merc's or a thrall's. None: they say nothing yet.</param>
    internal static Wanted Of(Reading reading, Id<Unit> unit, Func<OwnText, bool> which, Standing? speaksAs = null)
    {
        OwnWords own = reading.OwnWordsOf(unit);
        bool isFighter = !reading.AttackOf(unit).IsImprovised;
        return new(
            reading.Defs<OwnText>().Where(text => text.FromAi is not null && which(text) && (isFighter || !text.OnlyForFighters) && own.Texts.GetValueOrDefault(text.Key)?.By != Writer.Player)
                .OrderBy(text => text.Order).Select(text => new WantedText(text.Key, text.FromAi!.Value)).ToSeq(),
            speaksAs is not { } standing ? []
                : reading.Defs<Moment>().Where(moment => moment.FromAi > 0 && moment.Who.Contains(standing) && own.Lines.GetValueOrDefault(moment.Key)?.By != Writer.Player)
                    .Select(moment => new WantedLines(moment.Key, moment.FromAi, reading.The<UnitNumbers>().FromAi.LongestLine)).ToSeq());
    }

    internal IEnumerable<Field> Form() =>
        [.. Texts.Select(text => Field.Text(text.Text.Name, text.MostLetters)), .. Lines.Select(lines => Field.Texts(lines.Moment.Name, lines.MostLetters, lines.Most))];

    /// <summary>What the player wrote while the AI was writing stays.</summary>
    internal void Take(Change change, Id<Unit> unit, Request answered)
    {
        foreach (WantedText text in Texts)
            if (answered.AnswerTo(text.Text.Name) is [var says]) change.Write(unit, text.Text, says, Writer.Ai);
        foreach (WantedLines lines in Lines)
            if (answered.AnswerTo(lines.Moment.Name) is { } says) change.Write(unit, lines.Moment, says, Writer.Ai);
    }
}
