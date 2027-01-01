using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Battle;

/// <summary>The drawn iron rod a bar lies in: its frame goes around the bar, however large that is.</summary>
internal sealed class Rod(KitTools kit, Action changed) : IDisposable
{
    // Of the drawn rod, for each point the bar is high.
    private const float Beside = .358f, Above = .237f, Whole = 1.547f;
    private static readonly Color Empty = new(.09f, .063f, .047f, .82f), Shine = new(1, 1, 1, .28f);
    private readonly Inlay _drawn = new(kit, "iron", changed);

    /// <summary>Where the rod lies around this bar.</summary>
    public static Rect2 Around(Rect2 bar) => new(bar.Position - new Vector2(Beside, Above) * bar.Size.Y, bar.Size.X + 2 * Beside * bar.Size.Y, Whole * bar.Size.Y);

    /// <summary>Empty: what is filled comes over it.</summary>
    public void Draw(CanvasItem on, Rect2 bar)
    {
        _drawn.Draw(on, Around(bar));
        on.DrawRect(bar, Empty);
    }

    /// <param name="from">A share of the bar, as is the other end.</param>
    public static void Fill(CanvasItem on, Rect2 bar, float from, float to, Color colour)
    {
        if (to <= from) return;
        Rect2 part = new(bar.Position.X + bar.Size.X * from, bar.Position.Y, bar.Size.X * (to - from), bar.Size.Y);
        on.DrawRect(part, colour);
        on.DrawRect(new(part.Position, new(part.Size.X, bar.Size.Y / 3)), Shine);
    }

    public void Dispose() => _drawn.Dispose();
}
