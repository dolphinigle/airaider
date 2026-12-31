using Misfits.Core;

namespace Misfits.Units;

/// <summary>Names that go together: given names of men and women, and family names. They are the same in every language, and nobody in a game has one twice.</summary>
public sealed record NameList(Key<NameList> Key, Key<People> People, GivenNames Given, Seq<string> Family) : IRow<NameList>;

public sealed record GivenNames(Seq<NameSource> Man, Seq<NameSource> Woman)
{
    public Seq<NameSource> For(Gender gender) => gender == Gender.Man ? Man : Woman;
}

/// <summary>Names of one kind, such as those of the old north among the Wolfkin's.</summary>
/// <param name="Share">How many of the people named get one of these; all sources of a list make a whole.</param>
public sealed record NameSource(Share Share, Seq<string> Names);
