namespace Misfits.Game.Kit.Pieces;

/// <summary>What the words of a title stand on, drawn for it alone: quest-ui/plates, by the same key (E-0800, D-1103 points 4448, 4454).</summary>
/// <param name="Picture">One of the titles' pictures.</param>
/// <param name="Wide">On a stage of 1600.</param>
/// <param name="Ink">Its words are written in this.</param>
/// <param name="Calm">Where on it they may stand.</param>
internal sealed record Plate(string Picture, float Wide, string Ink, Calm Calm);

/// <summary>In shares of the plate.</summary>
internal sealed record Calm(float Wide, float Top, float Low);
