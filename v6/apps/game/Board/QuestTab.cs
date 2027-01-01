using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>One of the week's quests over the squad's page, on its giver's paper: its name, how hard it is, its chance.</summary>
internal sealed partial class QuestTab : Pressable
{
    public const float High = 88;
    private const float Widest = 252, Skull = 20, Seal = 50, Head = 8;
    private readonly bool _isOpen;

    /// <summary>How wide each of so many is, that none is cut off.</summary>
    public static float WideOf(int count, float room, float gap) => Math.Min(Widest, MathF.Floor((room - (count - 1) * gap) / Math.Max(1, count)));

    public QuestTab(KitTools kit, QuestNotice notice, QuestChance? chance, bool isOpen, float wide, Action opens) : base(kit, opens)
    {
        // A notice's paper, as wide as the tab: it is so high.
        float paper = wide * 1140 / 872;
        (_isOpen, CustomMinimumSize) = (isOpen, new(wide, High));
        // The paper's upper edge, and close under it its foot: the strip for the giver's name is too small here.
        Cut(0, Head, 0);
        Cut(Head, High - Head, paper - High + Head);
        AddChild(new Words(kit, notice.Called, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(18, 8), Size = new(wide - 36, 28) });
        for (int skull = 0; skull < notice.Skulls; skull++) AddChild(new Icon(kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(22 + skull * (Skull + 3), 49), Size = new(Skull, Skull) });
        AddChild(new Ornament(kit, "win-seal") { Position = new(wide - Seal - 16, 33), Size = new(Seal, Seal) });
        AddChild(new Words(chance is null ? "…" : NoticeCard.Percent(chance.Won), TextSize.Small, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(wide - Seal - 15, 42), Size = new(Seal - 2, 30) });

        void Cut(float top, float high, float from)
        {
            Control part = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore, Position = new(0, top), Size = new(wide, high) };
            part.AddChild(new Ornament(kit, GiverPaper.Of(notice).Piece) { Position = new(0, -from), Size = new(wide, paper) });
            AddChild(part);
        }
    }

    public override void _Draw()
    {
        if (_isOpen)
        {
            StyleBoxFlat glow = new() { BgColor = Colors.Transparent, ShadowColor = Colours.Picked, ShadowSize = 9 };
            DrawStyleBox(glow, new Rect2(Vector2.Zero, Size).Grow(-4));
        }
        DrawFocus(new(Vector2.Zero, Size));
    }

    protected override void Changed() => Modulate = State is PressState.Under or PressState.Pressed ? new(1.06f, 1.06f, 1.06f) : Colors.White;
}
