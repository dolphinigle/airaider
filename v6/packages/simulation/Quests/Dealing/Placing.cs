using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;

namespace Misfits.Quests;

/// <summary>Where the quests of a board lead, and with that against whom. No place is there twice.</summary>
/// <param name="taken">Where the cards lead that stand already.</param>
internal sealed class Placing(Reading reading, IEnumerable<Key<Place>> taken)
{
    private readonly HashSet<Key<Place>> _taken = [.. taken];
    private readonly QuestNumbers _numbers = reading.The<QuestNumbers>();

    /// <summary>First the enemy, then one of its places.</summary>
    public void Place(Draft card)
    {
        ILookup<Key<EnemyKind>, Place> free = FreeFor(card).ToLookup(place => place.Enemy);
        EnemyKind enemy = card.Dice.Pick([.. reading.Defs<EnemyKind>().Where(kind => free.Contains(kind.Key))], kind => (int)HowOften(kind).Parts);
        Go(card, card.Dice.Pick([.. free[enemy.Key]]));
        card.Hour = card.Dice.Below(24);
    }

    /// <summary>
    /// What lies on a land, a country or an enemy lies on at least one of the new cards. Is there none, the first moves that nothing else there
    /// needs; the oldest of what lies there comes first, and when no card is left the youngest goes without.
    /// </summary>
    public void MakeSure(Seq<Draft> cards)
    {
        LyingOn[] sure = [.. reading.LyingOnQuests().Where(one => reading.Def(one.What).HasSureCard)];
        foreach (LyingOn one in sure)
        {
            if (cards.Any(card => LiesOn(one, card))) continue;
            foreach (Draft card in cards.Where(card => !sure.Any(other => IsTheOnlyOne(card, other))))
            {
                Place[] there = [.. FreeFor(card).Where(place => reading.Touches(one, place, card.Origin))];
                if (there.Length == 0) continue;
                _taken.Remove(card.Place.Key);
                Go(card, card.Dice.Pick(there));
                break;
            }
        }

        bool IsTheOnlyOne(Draft card, LyingOn one) => LiesOn(one, card) && cards.Count(other => LiesOn(one, other)) == 1;
        bool LiesOn(LyingOn one, Draft card) => reading.Touches(one, card.Place, card.Origin);
    }

    /// <summary>What is open at the world's level. Who is wished for comes even before it is time, and then where it is soonest.</summary>
    private IEnumerable<Place> FreeFor(Draft card)
    {
        Place[] free = [.. reading.Defs<Place>().Where(place => !_taken.Contains(place.Key) && place.Enemy != card.Wish.NeverAgainst && (card.Wish.Against is not { } against || place.Enemy == against))];
        int level = reading.WorldLevel();
        if (card.Wish.Against is not null && free.Length > 0) level = Math.Max(level, free.Min(place => place.From));
        return free.Where(place => place.From <= level);
    }

    /// <summary>The peoples of the map are seldom the enemy, unless somebody wants it so.</summary>
    private Share HowOften(EnemyKind kind) => reading.Find(new Key<Country>(kind.Key.Name)) is null ? Share.All : _numbers.PeoplesOften;

    private void Go(Draft card, Place place)
    {
        // A fight at home takes nobody's place.
        if (card.Origin != Origin.AtHome) _taken.Add(place.Key);
        card.Place = place;
        card.Weather = card.Dice.Pick(reading.Def(place.Kind).Weathers);
    }
}
