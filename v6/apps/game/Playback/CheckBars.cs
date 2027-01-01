using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>At a check everybody has their health over their head, and over whoever tries it lies the chance once more, small: red up to the line, green beyond it (pictures midquest-2 and 9).</summary>
internal sealed partial class CheckBars(BattleStage stage, Tally tally, int by, float line) : Node2D
{
    private const float Wide = 150, High = 13, Over = 34, Apart = 9, TryingWide = 176, TryingHigh = 15;
    private static readonly Color Health = new("#63c22f"), Danger = new("#d23325"), Empty = new("#241a14"), White = new("#fffaf2");

    /// <summary>How far the roll has come.</summary>
    public float Roll { private get; set; }

    public override void _Process(double delta) => QueueRedraw();

    public override void _Draw()
    {
        for (int place = 0; place < tally.Squad.Count; place++)
        {
            Vector2 above = stage[new(Side.Squad, place)].Above;
            Rect2 health = new(above.X - Wide / 2, above.Y - Over, Wide, High);
            Frame(health);
            Fill(health, 0, tally.Squad[place].Share, Health);
            if (place != by) continue;
            Rect2 trying = new(above.X - TryingWide / 2, health.Position.Y - Apart - TryingHigh - 4, TryingWide, TryingHigh);
            Frame(trying);
            Fill(trying, 0, line, Danger);
            Fill(trying, line, 1, Health);
            float at = trying.Position.X + TryingWide * Roll;
            DrawColoredPolygon([new(at - 9, trying.Position.Y - 13), new(at + 9, trying.Position.Y - 13), new(at, trying.Position.Y + 1)], Colours.Ink);
            DrawColoredPolygon([new(at - 6, trying.Position.Y - 11), new(at + 6, trying.Position.Y - 11), new(at, trying.Position.Y - 2)], White);
        }
    }

    private void Frame(Rect2 bar)
    {
        DrawRect(bar.Grow(4.5f), White);
        DrawRect(bar.Grow(2.5f), Colours.Ink);
        DrawRect(bar, Empty);
    }

    private void Fill(Rect2 bar, float from, float to, Color colour)
    {
        if (to <= from) return;
        DrawRect(new(bar.Position.X + bar.Size.X * from, bar.Position.Y, bar.Size.X * (to - from), bar.Size.Y), colour);
        DrawRect(new(bar.Position.X + bar.Size.X * from, bar.Position.Y + 2, bar.Size.X * (to - from), 4), new(1, 1, 1, .3f));
    }
}
