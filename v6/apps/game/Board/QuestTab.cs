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
    private const float Wide = 252, Skull = 20, Seal = 62, Head = 8;
    // A notice's paper, as wide as the tab: it is so high.
    private const float Paper = Wide * 1140 / 872;
    private readonly bool _isOpen;

    public QuestTab(KitTools kit, QuestNotice notice, QuestChance? chance, bool isOpen, Action opens) : base(kit, opens)
    {
        (_isOpen, CustomMinimumSize) = (isOpen, new(Wide, High));
        // The paper's upper edge, and close under it its foot: the strip for the giver's name is too small here.
        Cut(0, Head, 0);
        Cut(Head, High - Head, Paper - High + Head);
        AddChild(new Words(kit, notice.Called, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(20, 15), Size = new(Wide - Seal - 32, 32) });
        for (int skull = 0; skull < notice.Skulls; skull++) AddChild(new Icon(kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(24 + skull * (Skull + 3), 51), Size = new(Skull, Skull) });
        AddChild(new Ornament(kit, "win-seal") { Position = new(Wide - Seal - 14, 13), Size = new(Seal, Seal) });
        AddChild(new Words(chance is null ? "…" : NoticeCard.Percent(chance.Won), TextSize.Plain, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(Wide - Seal - 8, 28), Size = new(Seal - 12, 32) });

        void Cut(float top, float high, float from)
        {
            Control part = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore, Position = new(0, top), Size = new(Wide, high) };
            part.AddChild(new Ornament(kit, GiverPaper.Of(notice).Piece) { Position = new(0, -from), Size = new(Wide, Paper) });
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
