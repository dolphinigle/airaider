using Misfits.Game.Kit.Layers;
using Misfits.Game.Pictures;

namespace Misfits.Game.Kit;

/// <summary>What every piece may need: the player's language, the pictures, the one tooltip, the sounds of the interface.</summary>
/// <param name="Sound">Plays a sound of the interface by its name in docs/design/sound.md, Part A.</param>
/// <param name="Tables">Where on a picture something is.</param>
/// <param name="Turns">Does a little in each picture of what is too much for one.</param>
public sealed record KitTools(Phrasebook Book, PictureLoader Pictures, Tables Tables, TipLayer Tips, Turns Turns, Action<string> Sound);
