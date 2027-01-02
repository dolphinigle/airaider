using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>One of the week's quests over the squad's page, on its giver's paper (picture quest-2-assignment): how hard it is above, its name, its chance on the seal at the foot.</summary>
internal sealed partial class QuestTab : Pressable
{
    public const float High = 106, Wide = 244;
    private const float Skull = 20, Strip = 26, Seal = 54, Head = 8, Edge = 12;
    private readonly bool _isOpen;

    public QuestTab(KitTools kit, QuestNotice notice, QuestChance? chance, bool isOpen, Action opens) : base(kit, opens)
    {
        // A notice's paper, as wide as the tab: it is so high.
        const float Paper = Wide * 1140 / 872;
        (_isOpen, Size, CustomMinimumSize) = (isOpen, new(Wide, High), new(Wide, High));
        // The paper's upper edge, and close under it its foot: the strip for the giver's name is too small here.
        Cut(0, Head, 0);
        Cut(Head, High - Head, Paper - High + Head);
        Plate strip = new(Colours.Rarity(Math.Min(5, notice.Skulls + 1)).Darkened(.15f)) { Position = new(Edge, 6), Size = new(Wide - 2 * Edge, Strip) };
        float from = (strip.Size.X - notice.Skulls * (Skull + 4) + 4) / 2;
        for (int skull = 0; skull < notice.Skulls; skull++) strip.AddChild(new Icon(kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(from + skull * (Skull + 4), 3), Size = new(Skull, Skull) });
        AddChild(strip);
        AddChild(new Words(kit, notice.Called, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Least = (int)TextSize.Small - 3, Position = new(Edge + 2, 31), Size = new(Wide - 2 * Edge - 4, 32) });
        AddChild(new Ornament(kit, "win-seal") { Position = new((Wide - Seal) / 2, High - Seal + 5), Size = new(Seal, Seal) });
        AddChild(new Words(chance is null ? "…" : NoticeCard.Percent(chance.Won), TextSize.Small, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Position = new((Wide - Seal) / 2 + 3, High - Seal + 18), Size = new(Seal - 6, 28) });

        void Cut(float top, float high, float at)
        {
            Control part = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore, Position = new(0, top), Size = new(Wide, high) };
            part.AddChild(new Ornament(kit, GiverPaper.Of(notice).Piece) { Position = new(0, -at), Size = new(Wide, Paper) });
            AddChild(part);
        }
    }

    public override void _Draw()
    {
        if (_isOpen)
        {
            StyleBoxFlat glow = new() { BgColor = Colors.Transparent, ShadowColor = Colours.Picked, ShadowSize = 12 };
            DrawStyleBox(glow, new Rect2(Vector2.Zero, Size).Grow(-4));
        }
        DrawFocus(new(Vector2.Zero, Size));
    }

    protected override void Changed() => Modulate = State is PressState.Under or PressState.Pressed ? new(1.06f, 1.06f, 1.06f) : Colors.White;
}
