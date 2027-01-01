using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Up to five finds that are opened together, in the fort's hall. All of it is known before the first cover flies off, and nothing is decided there.</summary>
/// <param name="Hall">Which hall it is: the Gate's tier.</param>
/// <param name="Finds">In the order in which they stand there, the best first as on the page they come from.</param>
public sealed record RevealView(int Hall, Seq<RevealedView> Finds);

/// <param name="Covered">As it was before.</param>
/// <param name="Star">Its own, which may be more than its cover's.</param>
public abstract record RevealedView(FindView Covered, Star Star);

/// <param name="Height">In centimetres.</param>
public sealed record PersonRevealed(FindView Covered, PersonView Who, int Height) : RevealedView(Covered, Who.Star);

public sealed record RelicRevealed(FindView Covered, Key<RelicThing> Thing, Line Name, Star Star, Seq<RelicBonusView> Bonuses) : RevealedView(Covered, Star);

/// <param name="Ours">Gold, goods and items.</param>
/// <param name="StillCovered">They lie with the others now.</param>
public sealed record ChestRevealed(FindView Covered, Seq<LootView> Ours, Seq<FindView> StillCovered) : RevealedView(Covered, Covered.Star);

/// <summary>What a relic does for who carries it: so much more of something, or so much of it more.</summary>
public sealed record RelicBonusView(Key<RelicEffect> Effect, Said Name, Amount? Plus, Share? Share);

public static class RevealShown
{
    private static readonly Key<BuildingKind> Gate = new("gate");

    /// <param name="told">What was told as they were opened.</param>
    public static RevealView? RevealView(this Reading reading, IEnumerable<Fact> told)
    {
        Fact[] facts = [.. told];
        if (facts.OfType<Opened>().FirstOrDefault() is not { } opened) return null;
        Dictionary<Id<Find>, ChestOpened> chests = facts.OfType<ChestOpened>().ToDictionary(chest => chest.Chest);
        return new(reading.Standing(Gate)?.Tier ?? 1, opened.Finds.OrderByDescending(find => find.Star).ThenBy(find => find.Kind).ThenBy(find => find.Id).Select(Of).ToSeq());

        RevealedView Of(Find find)
        {
            FindView covered = reading.FindView(find);
            if (find.Unit is { } unit) return new PersonRevealed(covered, reading.PersonView(unit), reading.Unit(unit).Height);
            if (find.Relic is { } id)
            {
                Relic relic = reading.Relic(id);
                return new RelicRevealed(covered, relic.Thing, reading.NameOf(relic.Thing), relic.Star, relic.Effects.Select(effect => Bonus(reading, effect)).ToSeq());
            }
            // What is in a chest lies with the others now, or is ours.
            ChestOpened chest = chests[find.Id];
            return new ChestRevealed(covered, chest.Ours.Select(loot => LootView.Of(reading, loot)).ToSeq(), reading.Unopened().Where(other => chest.Covered.Contains(other.Id)).Select(reading.FindView).ToSeq());
        }
    }

    private static RelicBonusView Bonus(Reading reading, OwnEffect effect)
    {
        // Every number an effect raises it raises alike: the first says it for all.
        Difference does = reading.Does(effect)[0];
        return new(effect.Effect, reading.NameOfEffect(effect.Effect), does.Share == Share.None ? new Amount(does.Plus) : null, does.Share == Share.None ? null : does.Share);
    }
}
