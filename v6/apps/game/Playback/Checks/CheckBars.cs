using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback.Checks;

/// <summary>At a check everybody has their health over their head, and over whoever tries it lies the chance once more, small: red up to the line, green beyond it (pictures midquest-2 and 9).</summary>
internal sealed partial class CheckBars(KitTools kit, BattleStage stage, Tally tally, int by, float line) : Node2D
{
    private const float Wide = 150, High = 13, Over = 34, Apart = 9, TryingWide = 176, TryingHigh = 15;
    private static readonly Color Health = new("#63c22f"), Danger = new("#d23325"), White = new("#fffaf2");

    private Rod? _rod;

    /// <summary>How far the roll has come.</summary>
    public float Roll { private get; set; }

    public override void _EnterTree() => (_rod, TextureFilter) = (new(kit, QueueRedraw), TextureFilterEnum.LinearWithMipmaps);

    public override void _ExitTree() => _rod?.Dispose();

    public override void _Process(double delta) => QueueRedraw();

    public override void _Draw()
    {
        for (int place = 0; place < tally.Squad.Count; place++)
        {
            Vector2 above = stage.OnPage(stage[new(Side.Squad, place)].Above);
            Rect2 health = new(above.X - Wide / 2, above.Y - Over, Wide, High);
            _rod?.Draw(this, health);
            Rod.Fill(this, health, 0, tally.Squad[place].Share, Health);
            if (place != by) continue;
            Rect2 trying = new(above.X - TryingWide / 2, health.Position.Y - Apart - TryingHigh - 4, TryingWide, TryingHigh);
            _rod?.Draw(this, trying);
            Rod.Fill(this, trying, 0, line, Danger);
            Rod.Fill(this, trying, line, 1, Health);
            float at = trying.Position.X + TryingWide * Roll;
            DrawColoredPolygon([new(at - 9, trying.Position.Y - 13), new(at + 9, trying.Position.Y - 13), new(at, trying.Position.Y + 1)], Colours.Ink);
            DrawColoredPolygon([new(at - 6, trying.Position.Y - 11), new(at + 6, trying.Position.Y - 11), new(at, trying.Position.Y - 2)], White);
        }
    }
}
