namespace Misfits.Game.Kit;

/// <summary>Every kind of thing that opens something when it is pressed (popups.md, "All things that open one").</summary>
public enum Thing
{
    Building, Person, Faction, Relic, Item, // these have a page
    Enemy, EnemyType, Attribute, Skill, Trait, Injury, Mood, Epithet, Good, Other, // these have none
}

/// <summary>Where it stands when it is pressed.</summary>
public enum Standing
{
    /// <summary>On the fort, in a menu, on the top bar.</summary>
    ToGoThere,
    /// <summary>As a row or card of a list that is about such things: a person in the Roster.</summary>
    InItsOwnList,
    /// <summary>In Jobs, "End the week?", a warning or a goal: the player wants to put it right.</summary>
    ToPutRight,
    /// <summary>Only mentioned, while the player reads or decides something else.</summary>
    Mentioned,
}

public enum Opens { Popup, Page, PicksIt }

/// <summary>
/// The one answer to "popup or page?" (popups.md, "Popup or page"; point 4137). The test: does the player press it to go there, or to ask what it is? No
/// screen decides it for itself.
/// </summary>
public static class Opening
{
    public static Opens Of(Thing thing, Standing standing) => (thing, standing) switch
    {
        ( > Thing.Item, _) => Opens.Popup,
        (_, Standing.Mentioned) => Opens.Popup,
        // Picked in its list, its facts beside it.
        (Thing.Faction or Thing.Relic or Thing.Item, Standing.InItsOwnList) => Opens.PicksIt,
        (Thing.Building, _) => Opens.Page,
        (Thing.Person, Standing.InItsOwnList or Standing.ToGoThere) => Opens.Page,
        // A person in a warning or a goal is a face that is only mentioned: the table names buildings alone.
        (Thing.Person, _) => Opens.Popup,
        (_, Standing.ToGoThere) => Opens.Page,
        _ => Opens.Popup,
    };

    /// <summary>The right mouse button on a face goes to that person's page from anywhere (D-0545).</summary>
    public static Opens OfRightButton(Thing thing, Standing standing) => thing == Thing.Person ? Opens.Page : Of(thing, standing);
}
