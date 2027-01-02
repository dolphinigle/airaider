using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>A notice's place on the board, with room for its pin and its glow.</summary>
internal sealed partial class NoticeSlot : Control
{
    private const float Above = 10;
    private static readonly Color Aside = new(.74f, .72f, .7f);
    public static readonly float High = NoticeCard.Whole.Y + Above;

    private readonly WordButton _callsBack;

    /// <param name="callsBack">At the foot of the one whose squad is ready to leave.</param>
    public NoticeSlot(NoticeCard card, WordButton callsBack)
    {
        (Card, _callsBack, MouseFilter) = (card, callsBack, MouseFilterEnum.Pass);
        AddChild(card);
        AddChild(callsBack);
        Resized += () =>
        {
            card.Position = new(MathF.Round((Size.X - card.Size.X) / 2), Above);
            callsBack.Size = callsBack.CustomMinimumSize;
            callsBack.Position = card.Position + new Vector2(MathF.Round((card.Size.X - callsBack.Size.X) / 2), card.Size.Y + 5 - callsBack.Size.Y);
        };
    }

    public NoticeCard Card { get; }

    public void Show(QuestNotice notice, Key<Season> season, QuestChance? chance, bool isPlanned, Func<Key<Units.Skill>, Line> nameOf, float sharpness, bool isOneSent)
    {
        // Beside the one that is sent the others stand back.
        Modulate = isOneSent && !notice.IsReady ? Aside : Colors.White;
        Card.IsSent = notice.IsReady;
        _callsBack.Visible = notice.IsReady;
        Card.Show(notice, season, chance, isPlanned, nameOf, sharpness);
    }
}

/// <summary>A coloured plate with something on it.</summary>
internal sealed partial class NailedPlate(Color ground) : Control
{
    public override void _Draw() => Framed.Nailed(this, new(Vector2.Zero, Size), ground, Colours.Card);

    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;
}

/// <summary>A place for each of the squad, filled as they are picked.</summary>
internal sealed partial class Seats(int all, int filled) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw()
    {
        Framed.Plate(this, new(Vector2.Zero, Size), Colours.Plate, Colours.Gilt);
        for (int seat = 0; seat < all; seat++) Framed.Disc(this, new(19 + seat * 26, Size.Y / 2), 11, seat < filled ? Colours.Lit : Colours.Dark, Colours.Gilt);
    }
}

/// <summary>Good for us, or bad.</summary>
internal sealed partial class UpOrDown(bool isGood) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw() => Drawn.Of(isGood ? "up" : "down").Stamp(this, new(Vector2.Zero, Size), isGood ? Colours.Good : Colours.Bad);
}

/// <summary>Something to be won, small: its picture on the printed card of its rarity, and how much of it or how many stars.</summary>
internal sealed partial class PrizeTile : Control
{
    public const float Wide = 74, High = 84;
    private readonly Star _star;

    /// <param name="large">Of its usual size.</param>
    public PrizeTile(KitTools kit, LootView loot, float large = 1)
    {
        TextSize letters = large switch { < 1.2f => TextSize.Small, < 1.5f => TextSize.Plain, _ => TextSize.Strong };
        (Size, MouseFilter, TextureFilter) = (new Vector2(Wide, High) * large, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        _star = Star.Of(loot.Rarity is { } rarity ? LootSigns.StarsOf(rarity) : 1);
        AddChild(new Icon(kit, LootSigns.Of(loot), loot.Name) { CustomMinimumSize = Vector2.Zero, Position = new Vector2(11, 5) * large, Size = new Vector2(52, 52) * large });
        if (loot.HowMuch is { } amount) AddChild(new Words(Numbers.Rounded(amount), letters, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new Vector2(4, 57) * large, Size = new Vector2(Wide - 8, 24) * large });
        else if (loot.Star is { } star) AddChild(new StarRow(star) { IsCentred = true, Position = new Vector2(6, 58) * large, Size = new Vector2(Wide - 12, 20) * large });
    }

    public override void _Draw() => RarityRim.Draw(this, new(Vector2.Zero, Size), _star);
}
