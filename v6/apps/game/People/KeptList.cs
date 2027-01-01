using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>How a list of people was left, in the plain values the desk can keep in a save. Who was picked is forgotten with the game.</summary>
internal sealed record KeptList(PersonFilter[] Filters, SortKind Sort, string? Of, OnlyKind? Only, string? OnlyKey, bool IsCards)
{
    public static KeptList From(PeopleListState state) => new([.. state.By.Filters], state.By.Sort.Kind, state.By.Sort.Of, state.By.Only?.Kind, state.By.Only?.Key, state.IsCards);

    public PeopleListState State => new(new(Filters.ToSeq(), new(Sort, Of)) { Only = Only is { } kind && OnlyKey is { } key ? new(kind, key) : null }, IsCards);
}
