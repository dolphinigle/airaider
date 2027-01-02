using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;

namespace Misfits.Views;

/// <summary>An epithet as an achievement: somebody of the company earns it, for the first time in all games.</summary>
/// <param name="Stories">Its own news, as the Journal knows them: "e5480/1".</param>
public sealed record AchievementView(Epithet Epithet, Line Name, Line Deed, Seq<string> Stories);

public static class Achievements
{
    private static readonly Derived<TheGame, Seq<AchievementView>> All = new("all achievements", (reading, _) =>
    {
        ILookup<string, Event> news = reading.Defs<Event>().SelectMany(row => row.After.OfType<Told>().Where(told => told.Fact == nameof(EpithetEarned))
            .SelectMany(told => told.Fields).Where(field => field.Field == nameof(EpithetEarned.Epithet)).Select(field => (Of: field.Value.ToString()!, Row: row))).ToLookup(one => one.Of, one => one.Row);
        return reading.Defs<Epithet>().OrderBy(epithet => epithet.Group).ThenBy(epithet => epithet.Order).Select(epithet => new AchievementView(epithet, reading.NameOf(epithet.Key), reading.WordOf(epithet.Key, "deed"),
            news[epithet.Key.Name].SelectMany(row => Enumerable.Range(1, row.Stories.Count).Select(number => $"{row.Key}/{number}")).ToSeq())).ToSeq();
    });

    /// <summary>In their groups, each group in its own order.</summary>
    public static Seq<AchievementView> AllAchievements(this Reading reading) => reading.Get(All);
}
