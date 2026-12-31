using Misfits.Game.Kit.Layers;

namespace Misfits.Game.Kit;

/// <summary>What every piece may need: the player's language, the one tooltip, the sounds of the interface.</summary>
/// <param name="Sound">Plays a sound of the interface by its name in docs/design/sound.md, Part A.</param>
public sealed record KitTools(Phrasebook Book, TipLayer Tips, Action<string> Sound);
