using System.Text.Json;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.NewGame;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What a save tells of its game, so that it can be shown without opening it: the note on the title screen.</summary>
internal static class SaveNote
{
    private const int FacesShown = 3;

    /// <summary>The player's own person first, then the best.</summary>
    public static AboutGame Of(Reading reading) => new(reading.CompanyName(), reading.Week())
    {
        Faces = [.. reading.Roster().Where(person => person.Standing == Units.Standing.Merc).OrderByDescending(person => reading.Unit(person.Unit).IsAvatar).ThenByDescending(person => person.Level).Take(FacesShown).Select(person => person.Look.Name)],
        Flag = JsonSerializer.Serialize(reading.FlagView(reading.CompanyFlag())),
    };

    /// <summary>None: it is written as another build wrote it.</summary>
    public static FlagView? FlagOf(AboutGame game)
    {
        try { return game.Flag is { } flag ? JsonSerializer.Deserialize<FlagView>(flag) : null; }
        catch (JsonException) { return null; }
    }
}
