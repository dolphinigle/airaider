using Godot;
using Misfits.Core;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>Where somebody is seen on a page: standing, or on a card.</summary>
/// <param name="At">Their feet; on a card its middle.</param>
/// <param name="Centimetre">How long one is there.</param>
public readonly record struct Whereabouts(Vector2 At, float Centimetre, bool IsCard);

public enum CardSide { Left, Right }

/// <summary>A page on which people can be picked up and put down (concept-art.md, "Dragging a unit"). The <see cref="Hand"/> does the holding.</summary>
public interface IGround
{
    /// <summary>What a note or a bubble must not leave.</summary>
    Rect2 Free { get; }

    /// <summary>In which upper corner the card of whoever is held lies at first. None: the page itself shows who they are.</summary>
    CardSide? ShowsCard { get; }

    /// <summary>Who can be picked up at this point.</summary>
    PersonView? PersonAt(Vector2 at);

    /// <summary>Why they can't be picked up now.</summary>
    Line? WhyNotHeld(PersonView who);

    /// <summary>They can't: their card shakes.</summary>
    void Shake(PersonView who);

    /// <summary>They are in hand now: the places say what they think of them.</summary>
    void Lifted(PersonView who, Vector2 at);

    /// <summary>Once a picture, while they are held.</summary>
    /// <param name="at">Where the middle of their body is.</param>
    void Holds(Vector2 at, float seconds);

    /// <param name="mustKnow">They are put down there: the answer is needed at once. Otherwise it may come a few pictures later.</param>
    PlaceSays Over(Vector2 at, bool mustKnow = false);

    /// <summary>They were let go. The page is as it was before.</summary>
    void LetGo();

    /// <returns>Whether the game did it.</returns>
    bool Drop(PersonView who, PlaceSays where);

    /// <summary>Where they are now, once the page shows what was sent.</summary>
    Whereabouts? PlaceOf(Id<Unit> unit);

    /// <summary>They stand there, seen again.</summary>
    void Landed(PersonView who, bool isGlad);

    /// <summary>What they say to their new work, if they have a line.</summary>
    void Ask(PersonView who, Key<Skill> skill, Action<string> says);

    /// <summary>Their page.</summary>
    void Open(PersonView who);
}
