using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>One of the squad in the strip at the bottom: face, name, HP, what they did, their battle item; over it how these foes take what they strike with (picture midquest-1).</summary>
internal sealed partial class MercCard : Control
{
    public const float Wide = 380;
    private const float FaceWide = 128, FaceHigh = 146, Left = 145, BarDown = 50, BarWide = 220, BarHigh = 33, Numbers = 105, Sign = 32, TabHigh = 48, TabWide = 222, Item = 60;
    private static readonly Color Full = new("#63c22f"), Blocks = new("#3f9bea"), Empty = new("#33241f"), Bronze = new("#a9763f"), Dead = new("#ff3b2e");
    private readonly Clipped _face;
    private readonly GoerView _who;
    private readonly string _tab;
    private readonly Node2D _tipped = new();
    private readonly Rim _rim;
    private readonly Words _struck, _dealt, _wounds;
    private readonly Icon _hurt;
    private Counted? _stands;

    public MercCard(KitTools kit, GoerView who)
    {
        (_who, Size, MouseFilter) = (who, new(Wide, 168), MouseFilterEnum.Ignore);
        _tab = who.Match == Match.Usual ? "" : kit.Book.Say(Line.Of(who.Match == Match.Weak ? "playback/weak" : "playback/resists"));
        _tipped.Position = new(FaceWide / 2, FaceHigh / 2);
        AddChild(_tipped);
        _tipped.AddChild(_face = new(kit, who.Look.Name, new(FaceWide, FaceHigh), 14) { Position = -new Vector2(FaceWide, FaceHigh) / 2 });
        _tipped.AddChild(_rim = new(who.Star, kit.Book.Say(Line.Of("playback/down"))) { Position = _face.Position, Size = _face.Size, MouseFilter = MouseFilterEnum.Ignore });
        AddChild(new Words(who.Name, TextSize.Strong, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(Left, 2), Size = new(BarWide, 38) });
        float at = Left;
        _struck = Number("company-numbers/kills", 66);
        _dealt = Number("company-numbers/damage", 92);
        _hurt = Sign_("company-numbers/injuries");
        AddChild(_wounds = Words_(at + Sign + 2, 24));
        if (who.Item is { } item) AddChild(new Icon(kit, "battle-items/" + item, null) { CustomMinimumSize = Vector2.Zero, Position = new(Left + BarWide - Item + 10, Numbers - 8), Size = new(Item - 20, Item - 20) });
        if (who.Match != Match.Usual) AddChild(new Icon(kit, "damage-types/" + who.Strikes.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new(Left - 6, -TabHigh + 8), Size = new(36, 36) });

        Words Number(string icon, float wide)
        {
            Sign_(icon);
            Words words = Words_(at + Sign + 2, wide - Sign - 2);
            AddChild(words);
            at += wide;
            return words;
        }

        Icon Sign_(string icon)
        {
            Icon sign = new(kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(at, Numbers - 1), Size = new(Sign, Sign) };
            AddChild(sign);
            return sign;
        }

        static Words Words_(float left, float wide) => new("0", TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Position = new(left, Numbers - 4), Size = new(wide, 38) };
    }

    public void Show(Counted stands)
    {
        if (_stands == stands) return;
        _stands = stands;
        _struck.Text = $"{stands.Struck}";
        _dealt.Text = Kit.Numbers.Rounded(stands.Dealt);
        (_wounds.Text, _wounds.Visible, _hurt.Visible) = ($"{stands.Wounds}", stands.Wounds > 0, stands.Wounds > 0);
        (_face.IsGrey, _rim.IsDown, _tipped.Rotation) = (stands.IsDown, stands.IsDown, stands.IsDown ? -.09f : 0);
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_stands is not { } stands) return;
        if (_who.Match != Match.Usual) Tab();
        Rect2 bar = new(Left, BarDown, BarWide, BarHigh);
        Box(bar.Grow(3), Colours.Ink, Bronze, 2, BarHigh / 2 + 3);
        Box(bar, Empty, Colors.Transparent, 0, BarHigh / 2);
        float hp = stands.Share, blue = Math.Min(hp, 1 - stands.Shield);
        if (stands.Shield > 0) Part(bar, Math.Max(hp, blue + stands.Shield), Blocks);
        Part(bar, stands.Shield > 0 ? blue : hp, Full);
        Write($"{Kit.Numbers.Rounded(stands.Hp)}/{Kit.Numbers.Rounded(stands.Most)}", new(bar.Position.X, bar.Position.Y + 25), BarWide, TextSize.Plain, stands.IsDown ? Dead : Colors.White);
        if (_who.Item is null) return;
        Vector2 middle = new(Left + BarWide - Item / 2, Numbers + Item / 2 - 18);
        DrawCircle(middle, Item / 2, Colours.Ink, antialiased: true);
        DrawCircle(middle, Item / 2 - 2, Bronze, antialiased: true);
        DrawCircle(middle, Item / 2 - 5, Colours.Card, antialiased: true);
    }

    /// <summary>As a tongue of cloth on the card's upper edge, its corners running out to the sides.</summary>
    private void Tab()
    {
        bool isGood = _who.Match == Match.Weak;
        Color cloth = isGood ? new("#2f5a22") : new("#7d2420"), rim = isGood ? new("#7cc247") : new("#e0604a");
        float from = Left - 32, to = from + TabWide;
        Vector2[] edge = [new(from - 14, 0), new(from - 4, -6), new(from + 6, -TabHigh + 16), new(from + 12, -TabHigh + 6), new(from + 24, -TabHigh), new(to - 24, -TabHigh), new(to - 12, -TabHigh + 6), new(to - 6, -TabHigh + 16), new(to + 4, -6), new(to + 14, 0)];
        DrawColoredPolygon(edge, cloth);
        DrawPolyline(edge, rim, 3, antialiased: true);
        float arrow = from + 82, up = isGood ? 1 : -1, middle = -TabHigh / 2 + 2;
        Color lit = isGood ? new("#6fe03a") : new("#ff4a36");
        DrawColoredPolygon([new(arrow, middle - 14 * up), new(arrow + 12, middle), new(arrow + 5, middle), new(arrow + 5, middle + 13 * up), new(arrow - 5, middle + 13 * up), new(arrow - 5, middle), new(arrow - 12, middle)], lit);
        Write(_tab, new(arrow + 18, middle + 9), to - arrow - 24, TextSize.Strong, Colours.OnDark, HorizontalAlignment.Left);
    }

    private void Part(Rect2 bar, float share, Color colour)
    {
        if (share <= 0) return;
        Rect2 part = new(bar.Position, new(Math.Max(BarHigh * .6f, bar.Size.X * share), bar.Size.Y));
        Box(part, colour, Colors.Transparent, 0, BarHigh / 2);
        Box(new(part.Position + new Vector2(8, 4), new(Math.Max(0, part.Size.X - 16), 8)), new(1, 1, 1, .3f), Colors.Transparent, 0, 4);
    }

    private void Box(Rect2 where, Color ground, Color rim, int thick, float round)
    {
        StyleBoxFlat box = new() { BgColor = ground, BorderColor = rim, AntiAliasing = true };
        box.SetBorderWidthAll(thick);
        box.SetCornerRadiusAll((int)round);
        DrawStyleBox(box, where);
    }

    private void Write(string text, Vector2 at, float wide, TextSize size, Color ink, HorizontalAlignment align = HorizontalAlignment.Center)
    {
        Font font = Type.Of(Weight.Heavy);
        DrawStringOutline(font, at, text, align, wide, (int)size, 7, Colours.Ink);
        DrawString(font, at, text, align, wide, (int)size, ink);
    }

    /// <summary>It lies over the face, and "Down" over both, slanted.</summary>
    private sealed partial class Rim(Star star, string down) : Control
    {
        public bool IsDown { private get; set { field = value; QueueRedraw(); } }

        public override void _Draw()
        {
            RarityRim.Draw(this, new(Vector2.Zero, Size), star, 6, 14);
            if (!IsDown) return;
            Font font = Type.Of(Weight.Heavy, isSlanted: true);
            Vector2 at = new(-10, Size.Y * .8f);
            DrawSetTransform(at, -.12f);
            DrawStringOutline(font, Vector2.Zero, down, HorizontalAlignment.Center, Size.X + 20, (int)TextSize.Title, 12, Colours.Ink);
            DrawString(font, Vector2.Zero, down, HorizontalAlignment.Center, Size.X + 20, (int)TextSize.Title, Dead);
        }
    }
}
