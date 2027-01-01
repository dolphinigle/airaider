using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>A battle item takes the foes' mod away: its sign breaks in two over them (picture midquest-12).</summary>
internal sealed partial class BrokenMod : Node2D
{
    private const float Side = 112, Down = 226;
    private static readonly Color Bronze = new("#a9763f");
    private readonly Control[] _halves = [new(), new()];
    private readonly string _says;

    public BrokenMod(KitTools kit, ModView mod)
    {
        _says = kit.Book.Say(Line.Of("playback/broken", ("mod", mod.Name)));
        Position = new(BattleStage.Wide / 2 - 60, Down);
        foreach ((int number, Control half) in _halves.Index())
        {
            (half.ClipContents, half.Size, half.MouseFilter) = (true, new(Side / 2, Side), Control.MouseFilterEnum.Ignore);
            Coin coin = new() { Size = new(Side, Side), Position = new(-number * Side / 2, 0), MouseFilter = Control.MouseFilterEnum.Ignore };
            coin.AddChild(new Icon(kit, MoveSigns.OfMod(mod), null) { CustomMinimumSize = Vector2.Zero, Position = new(18, 18), Size = new(Side - 36, Side - 36) });
            half.AddChild(coin);
            AddChild(half);
        }
        Goes = 0;
    }

    /// <summary>0: it is just breaking, 1: it is gone.</summary>
    public float Goes
    {
        set
        {
            float apart = 1 - MathF.Pow(1 - Math.Min(1, value * 3), 3);
            (_halves[0].Position, _halves[0].Rotation) = (new(-Side / 2 - 11 * apart, -Side / 2), -.12f * apart);
            (_halves[1].Position, _halves[1].Rotation) = (new(11 * apart, -Side / 2 + 5 * apart), .12f * apart);
            Modulate = new(1, 1, 1, Math.Min(1, (1 - value) * 5));
        }
    }

    public override void _Draw()
    {
        Font font = Type.Of(Weight.Heavy);
        Vector2 at = new(Side / 2 + 34, 15);
        DrawStringOutline(font, at, _says, fontSize: (int)TextSize.Title, size: 13, modulate: Colours.Ink);
        DrawString(font, at, _says, fontSize: (int)TextSize.Title, modulate: Colours.OnDark);
    }

    private sealed partial class Coin : Control
    {
        public override void _Draw()
        {
            DrawCircle(Size / 2, Side / 2, Colours.Ink, antialiased: true);
            DrawCircle(Size / 2, Side / 2 - 3, Bronze, antialiased: true);
            DrawCircle(Size / 2, Side / 2 - 8, Colours.Card, antialiased: true);
        }
    }
}
