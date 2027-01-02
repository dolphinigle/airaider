using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What must be true of the map and its places, beyond their form.</summary>
internal static class ContentRules
{
    private const int PlacesOfAnEnemy = 10, RoomsForCurios = 10, RoomsForBoss = 2;
    /// <summary>All its own and whatever else could stand beside them.</summary>
    private const int LargestBoard = 12;

    public static void Add(Registry to)
    {
        to.Check<EnemyKind>((reading, kind) => reading.Defs<Place>().Count(place => place.Enemy == kind.Key) is var places and not PlacesOfAnEnemy ? [$"it has {places} places, not {PlacesOfAnEnemy}."] : []);
        to.Check<QuestNumbers>((reading, _) => OfLevels(reading));
        to.Check<Place>((reading, place) => OfPlace(reading, place).Concat(OfRooms(place)).Concat(place.Curios.SelectMany(curio => OfCurio(reading, place, curio))));
        to.Check<LandKind>((reading, kind) => reading.Defs<Season>().Where(season => !kind.Weathers.ContainsKey(season.Key)).Select(season => $"it has no weather for {season.Key}."));
        to.Check<PlaceKind>((_, kind) => kind.Weathers.Count == 0 ? ["it has no weather."] : []);
        to.Check<Mix>((reading, mix) => mix.Cards.Any(card => reading.Def(card).Order > reading.Def(mix.OpenedBy).Order) ? ["it has a card that is harder than what opens it."] : []);
        to.Check<QuestShape>(OfShape);
        to.Check<Difficulty>((reading, difficulty) => reading.Find(new Key<QuestShape>(difficulty.Key.Name)) is null ? ["no row of quests/difficulties says what such a quest is like."] : []);
        to.Check<QuestCondition>((_, one) => one is { On: LiesOn.All, HasSureCard: true } ? ["it lies on every card, so it needs no sure one."] : one is { PaysFavour: true, On: not LiesOn.Country } ? ["favour is a country's."] : []);
    }

    /// <summary>More is open at every level than the largest board holds. From level to level it only gets more, so the first tells.</summary>
    private static IEnumerable<string> OfLevels(Reading reading)
    {
        int open = reading.Defs<Place>().Count(place => place.From <= 1);
        if (open <= LargestBoard) yield return $"only {open} places are open at level 1, and a board can hold {LargestBoard} cards.";
    }

    private static IEnumerable<string> OfShape(Reading reading, QuestShape shape)
    {
        if (reading.Find(new Key<Difficulty>(shape.Key.Name)) is null) yield return "there is no difficulty of this name.";
        if (shape.Fights.Count == 0 || shape.Checks.Count == 0 || shape.Fights.Min() < 1 || shape.Checks.Min() < 1) yield return "it needs at least a fight and a check.";
        if (shape.Fights.Max() - 1 + shape.Checks.Max() > RoomsForCurios) yield return "a place hasn't so many rooms.";
        if (shape.Weeks < 1) yield return "it stands at least a week.";
    }

    private static IEnumerable<string> OfPlace(Reading reading, Place place)
    {
        if (place.From < 1) yield return "the first level is 1.";
        if (place.Land is { } land && reading.Def(land).Country != place.Country) yield return $"{land} lies in another country.";
        if (reading.Defs<Place>().Any(other => other.Key != place.Key && other.Picture == place.Picture)) yield return "another place has the same pictures.";
        foreach (Holds holds in Enum.GetValues<Holds>())
            if (!place.Curios.Any(curio => curio.Holds.Contains(holds))) yield return $"no curio holds {holds}.";
    }

    private static IEnumerable<string> OfRooms(Place place)
    {
        if (place.Rooms.Count(room => room.IsForBoss) != RoomsForBoss || place.Rooms.Count(room => !room.IsForBoss) != RoomsForCurios) yield return $"it needs {RoomsForCurios} rooms for a curio and {RoomsForBoss} for a boss.";
        string[] keys = [.. place.Rooms.Select(room => room.Key), .. place.Curios.Select(curio => curio.Key), .. place.Curios.Select(curio => curio.Other).OfType<string>()];
        foreach (string twice in keys.GroupBy(key => key).Where(same => same.Count() > 1).Select(same => same.Key)) yield return $"two are called {twice}.";
    }

    private static IEnumerable<string> OfCurio(Reading reading, Place place, Curio curio)
    {
        if (curio.Holds.Count == 0) yield return $"{curio.Key} holds nothing.";
        if (curio.Rooms.Count == 0 || curio.Rooms.Any(key => !place.Rooms.Any(room => room.Key == key && !room.IsForBoss))) yield return $"{curio.Key} needs rooms that are for a curio.";
        if (curio.Skills.Count is not (2 or 3) || curio.Skills.DistinctBy(way => way.Skill).Count() != curio.Skills.Count) yield return $"{curio.Key} needs two or three skills, each once.";
        if (curio.Is == CurioIs.Person && curio.Voice is null) yield return $"{curio.Key} is a person and has no voice.";
        foreach (CurioVoice voice in Voices(curio).Where(voice => !reading.Defs<CurioClips>().Any(clips => clips.Manner == voice.Manner && clips.Gender == voice.Gender))) yield return $"{curio.Key}: nobody was recorded as {voice.Manner} and {voice.Gender}.";
        if (curio.Other is not null && curio.Voice is null) yield return $"{curio.Key} is nobody, so nobody can stand there instead.";
    }

    /// <summary>Of who is met there, and of who stands there instead.</summary>
    private static IEnumerable<CurioVoice> Voices(Curio curio) => curio.Voice is not { } voice ? [] : curio.Other is null ? [voice] : [voice, voice with { Gender = voice.Gender == Gender.Man ? Gender.Woman : Gender.Man }];
}
