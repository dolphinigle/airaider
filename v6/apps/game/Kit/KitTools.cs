using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Pictures;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Kit;

/// <summary>What every piece may need: the player's language, the pictures, the one tooltip, the sounds of the interface.</summary>
/// <param name="Sound">Plays a sound of the interface by its name in docs/design/sound.md, Part A.</param>
/// <param name="Tables">Where on a picture something is.</param>
/// <param name="Turns">Does a little in each picture of what is too much for one.</param>
public sealed record KitTools(Phrasebook Book, PictureLoader Pictures, Tables Tables, TipLayer Tips, Turns Turns, Action<string> Sound)
{
    /// <summary>Opens the popup of a thing, wherever its sign stands. The open game says how; where there is none, nothing opens.</summary>
    public Action<Topic> Asks { get; set; } = _ => { };

    /// <summary>The same thing in short, for the pointer. None: no game is open.</summary>
    public Func<Topic, Tip?> Explains { get; set; } = _ => null;

    /// <summary>Opens the page of somebody of ours, wherever their face stands. It gives back what is open then; nothing: they have no page.</summary>
    public Func<Id<Unit>, Godot.Control?> Meets { get; set; } = _ => null;

    /// <summary>The same for an enemy. It gives back what it has opened.</summary>
    public Func<EnemyPageView, Godot.Control?> AsksFoe { get; set; } = _ => null;
}
