using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A line of somebody in an answer: what they say and how it sounds.</summary>
public static class SpokenWords
{
    private const string How = "-sounds";

    /// <param name="by">Whose name may stand before it, and is taken off.</param>
    /// <param name="howSaid">How a line can sound.</param>
    public static IEnumerable<Field> Form(string name, Described by, int mostLetters, Seq<Key<Noise>> howSaid) => [Field.Text(name, mostLetters, speakers: [$"{by.Name.Given} {by.Name.Family}"]), Field.OneOf(name + How, howSaid.Select(one => one.Name).ToSeq())];

    public static Seq<Key<Noise>> Ways(Reading reading) => reading.Defs<Noise>().Where(noise => noise.Expresses).Select(noise => noise.Key).ToSeq();

    /// <summary>With no answer for it, as it was.</summary>
    public static Remark With(Remark remark, string name, Request answered) => Of(name, answered) is { } said ? remark with { Says = said.Says, Sounds = said.Sounds } : remark;

    /// <returns>None: nothing was answered. Without a sound: it wasn't answered how.</returns>
    public static (string Says, Key<Noise>? Sounds)? Of(string name, Request answered) =>
        answered.AnswerTo(name) is not [var says] ? null : (says, answered.AnswerTo(name + How) is [var sounds] ? new Key<Noise>(sounds) : null);
}
