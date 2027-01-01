using Godot;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>A building of the tree. Its colour is its state (point 2818).</summary>
internal sealed partial class TreeSign : Pressable
{
    private const float Side = 122, Sign = 92, Seal = 46, Padlock = 38;
    /// <summary>The middle of the sign: there the lines meet.</summary>
    public static readonly Vector2 Middle = new(Side / 2, Sign / 2 + 2);

    private readonly float _nameWide;

    public SignView View { get; }

    public TreeSign(KitTools kit, SignView view, Action picks) : base(kit, picks)
    {
        View = view;
        _nameWide = Math.Min(Side, Words.WidthOf(kit.Book.Say(view.Name), TextSize.Small, view.Tier is null ? Weight.Bold : Weight.Heavy) + 8);
        Size = CustomMinimumSize = new(Side, Side);
        bool stands = view.Tier is not null, isLocked = view.State == SignState.Locked;
        Icon sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero, Position = new((Side - Sign) / 2, 2), Size = new(Sign, Sign) };
        if (!stands) sign.Material = isLocked ? Colours.Locked : Colours.Brown;
        AddChild(sign);
        AddChild(new Words(kit, view.Name, TextSize.Small, stands ? Weight.Heavy : Weight.Bold) { Ink = stands ? Colours.Ink : Colours.Faint, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(1, Sign - 1), Size = new(Side - 2, Side - Sign) });
        if (view.Tier is { } tier) AddChild(new TierSeal(tier, Seal) { Position = new(Side - Seal - 2, -4) });
        else if (isLocked) AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(Side - Padlock - 12, Sign - Padlock - 6), Size = new(Padlock, Padlock) });
    }

    public bool IsPicked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    public override void _Draw()
    {
        if (IsPicked || State is PressState.Under or PressState.Pressed)
        {
            StyleBoxFlat card = new() { BgColor = Colours.Card with { A = IsPicked ? 1 : .75f }, BorderColor = Colours.Gilt, ShadowColor = Colours.Shadow, ShadowSize = IsPicked ? 6 : 0, AntiAliasing = true };
            card.SetBorderWidthAll(IsPicked ? 3 : 0);
            card.SetCornerRadiusAll(10);
            DrawStyleBox(card, new(Vector2.Zero, Size));
        }
        // A line that goes on under it doesn't run through its name.
        else DrawRect(new((Side - _nameWide) / 2, Sign + 1, _nameWide, Side - Sign - 3), Colours.Paper);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-3));
    }
}

/// <summary>The name of a family with its picture, in the colour of its lines. No box (point 2813).</summary>
internal sealed partial class FamilyName : Control
{
    private const float High = 56;

    public FamilyName(KitTools kit, FamilyView family)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        string name = kit.Book.Say(family.Name);
        AddChild(new Icon(kit, FamilyTab.IconOf(family.Family), null) { CustomMinimumSize = Vector2.Zero, Size = new(High, High) });
        AddChild(new Words(name, TextSize.Heading, Weight.Heavy) { Ink = Colours.Family((int)family.Family), Position = new(High + 8, 0), Size = new(Words.WidthOf(name, TextSize.Heading, Weight.Heavy), High) });
    }
}

/// <summary>The company's own flag, standing free in the middle (point 2812).</summary>
internal sealed partial class TreeFlag : Node2D
{
    private const float PoleHigh = 176, ClothWide = 104;

    public TreeFlag(KitTools kit, FlagView flag)
    {
        AddChild(new FlagCloth(kit.Pictures, flag, new(new(-32, -66), ClothWide, IsHanging: false, 0)));
    }

    public override void _Draw()
    {
        // A mound of grass, the pole with its knob; the cloth hangs before it.
        Vector2[] mound = [.. Enumerable.Range(0, 25).Select(at => new Vector2(Mathf.Cos(MathF.PI * at / 24) * 66 - 9, PoleHigh / 2 + 14 - Mathf.Sin(MathF.PI * at / 24) * 26))];
        DrawColoredPolygon(mound, Colours.Family((int)BuildFamily.Farmland).Lightened(.25f));
        DrawPolyline([.. mound, mound[0]], Colours.Ink, 3, true);
        Rect2 pole = new(-39, -PoleHigh / 2, 10, PoleHigh);
        DrawRect(pole, Colours.Tier(1).Lightened(.15f));
        DrawRect(pole, Colours.Ink, false, 2.5f);
        DrawCircle(new(-34, -PoleHigh / 2), 8, Colours.Ink, antialiased: true);
        DrawCircle(new(-34, -PoleHigh / 2), 5.5f, Colours.Lit, antialiased: true);
    }
}
