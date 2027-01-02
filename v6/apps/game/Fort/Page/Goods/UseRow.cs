using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>A use of a good on a card: what has it is cream with a firm edge, what is still to come grey with a dashed one, a lock and its tier (point 3658).</summary>
internal abstract partial class UseCard : Control
{
    protected UseCard(Vector2 size, bool isToCome) => (Size, CustomMinimumSize, IsToCome, MouseFilter) = (size, size, isToCome, MouseFilterEnum.Ignore);

    protected bool IsToCome { get; }

    public static void Ground(CanvasItem on, Vector2 size, bool isToCome, bool isUnder = false)
    {
        Rect2 box = new(Vector2.Zero, size);
        if (isToCome) Framed.Stitched(on, box, isUnder ? Colours.PickedCard : Colours.Sunk with { A = .5f }, Colours.Faint with { A = .7f });
        else Framed.Card(on, box, isUnder ? Colours.PickedCard : Colours.Card, Colours.Low);
    }

    public override void _Draw() => Ground(this, Size, IsToCome);

    protected void Put(Control part, Rect2 where)
    {
        (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}

/// <summary>A need, a toggle or a battle item: whose building, what it gives, and whether it is on.</summary>
internal sealed partial class UseRow : UseCard
{
    private const float State = 66;

    private bool _isUnder;

    public UseRow(KitTools kit, UseView use, Vector2 size) : base(size, use.State == UseState.NotYet)
    {
        if (use.Is is { } thing)
        {
            this.Opens(kit, () => kit.Asks(thing), onLeft: true);
            MouseEntered += () => Under(true);
            MouseExited += () => Under(false);
        }
        Color ink = IsToCome ? Colours.Faint : Colours.Ink;
        Put(new Icon(kit, use.Item is { } item ? "battle-items/" + item : Signs.Of(use.Where), null) { IsGrey = IsToCome }, new(6, 4, size.Y - 8, size.Y - 8));
        float from = size.Y + 6, right = size.X - 10 - (use.State == UseState.On ? 0 : State);
        if (Gives(use) is var (sign, number, says))
        {
            float words = Words.WidthOf(kit.Book.Say(says), TextSize.Small, Weight.Plain) + 4, digits = Words.WidthOf(number, TextSize.Plain, Weight.Heavy) + 4;
            Put(new Words(kit, says, TextSize.Small) { Ink = ink }, new(right - words, 0, words, size.Y));
            Put(new Words(number, TextSize.Plain, Weight.Heavy) { Ink = ink }, new(right - words - digits, 0, digits, size.Y));
            right -= words + digits + 38;
            Put(new Icon(kit, sign, null) { IsGrey = IsToCome }, new(right, (size.Y - 34) / 2, 34, 34));
        }
        VBoxContainer both = new() { Alignment = BoxContainer.AlignmentMode.Center };
        both.AddThemeConstantOverride("separation", -3);
        both.AddChild(new Words(kit, use.Name, TextSize.Plain, Weight.Bold) { GivesWay = true, Ink = ink });
        both.AddChild(new Words(kit, use.Stands ? use.WhereName : Line.Of("fort-page/goods/not-built", ("building", use.WhereName)), TextSize.Small) { GivesWay = true, Ink = ink });
        Put(both, new(from, 0, right - from - 8, size.Y));
        if (IsToCome) Lock(kit, this, use.Tier, new(size.X - State, 8));
        else if (use.State == UseState.Off) Put(new Icon(kit, "states-of-things-and-buildings/switched-off", null), new(size.X - 46, (size.Y - 36) / 2, 36, 36));
    }

    public override void _Draw() => Ground(this, Size, IsToCome, _isUnder);

    private void Under(bool isUnder)
    {
        _isUnder = isUnder;
        QueueRedraw();
    }

    /// <summary>The tier it opens at and a lock.</summary>
    public static void Lock(KitTools kit, Control on, int tier, Vector2 at)
    {
        on.AddChild(new TierBanner(tier, 24) { Position = at });
        on.AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = at + new Vector2(28, 3), Size = new(30, 30) });
    }

    private static (string Sign, string Number, Line Says)? Gives(UseView use) => use switch
    {
        { Kind: UseKind.Morale, Points: { } points } => (Signs.Numbers + "morale", Numbers.Change(points), Line.Of("fort-page/goods/each-merc")),
        { Kind: UseKind.Terror, Points: { } points } => (Signs.Numbers + "terror", Numbers.Change(points), Line.Of("fort-page/goods/each-thrall")),
        { Helps: { } helps } => (Signs.Numbers + "effectiveness", Numbers.Percent(helps), Line.Of("fort-page/goods/effectiveness")),
        _ => null,
    };
}

/// <summary>New rooms and higher tiers cost it.</summary>
internal sealed partial class BuildsRow : UseCard
{
    public BuildsRow(KitTools kit, Seq<int> tiers, Vector2 size) : base(size, isToCome: false)
    {
        Put(new Icon(kit, "menus-and-layers/build", null), new(6, 4, size.Y - 8, size.Y - 8));
        float banners = tiers.Count * 30 + 10;
        Put(new Words(kit, Line.Of("fort-page/goods/rooms-and-tiers"), TextSize.Plain, Weight.Bold) { GivesWay = true }, new(size.Y + 6, 0, size.X - size.Y - banners - 14, size.Y));
        foreach ((int at, int tier) in tiers.Index()) AddChild(new TierBanner(tier, 24) { Position = new(size.X - banners + at * 30, 8) });
    }
}

/// <summary>A good it is made into, with the sign of where.</summary>
internal sealed partial class MadeTile : Pressable
{
    private readonly bool _isToCome;

    public MadeTile(KitTools kit, UseView use, Vector2 size, Action opens) : base(kit, opens)
    {
        (_isToCome, CustomMinimumSize, Size) = (use.State == UseState.NotYet, size, size);
        Tip = new(use.Name, use.WhereName);
        Put(new Icon(kit, "goods/" + use.Into, null) { IsGrey = _isToCome }, new(26, 6, size.X - 36, size.X - 42));
        Put(new Icon(kit, Signs.Of(use.Where), null) { IsGrey = _isToCome }, new(4, 42, 40, 40));
        Put(new Words(kit, use.Name, TextSize.Small, Weight.Bold) { GivesWay = true, Align = HorizontalAlignment.Center, Ink = _isToCome ? Colours.Faint : Colours.Ink }, new(5, size.Y - 38, size.X - 10, 34));
        if (_isToCome) UseRow.Lock(kit, this, use.Tier, new(4, 3));
    }

    public override void _Draw()
    {
        UseCard.Ground(this, Size, _isToCome, State is PressState.Under or PressState.Pressed);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private void Put(Control part, Rect2 where)
    {
        (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}
