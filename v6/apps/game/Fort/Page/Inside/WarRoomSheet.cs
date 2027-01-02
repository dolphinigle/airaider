using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>
/// The sheet of the War Room (D-1103 points 2207, 4576): the way to the quests, and what its upgrades open: how hard the next quests are, which rewards to hunt for, and which one not to drop.
/// </summary>
internal sealed partial class WarRoomSheet : InsideSheet
{
    private const float Gap = 8, MixHigh = 62, LeastMixHigh = 40, HeadHigh = 46, HeadGap = 6, WishHigh = 116, WorthHigh = 34, QuestsWide = 420;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Goes> _goes;
    private readonly List<Opening> _openings = [];
    private InsideView? _view;

    public WarRoomSheet(KitTools kit, Playing playing, Action<Goes> goes)
    {
        (_kit, _playing, _goes, MouseFilter) = (kit, playing, goes, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override IReadOnlyList<Opening> Openings => _openings;

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.WarRoom is not { } room) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        _openings.Clear();
        float y = Quests(room);
        float high = MixHighOf(room, Size.Y - y);
        if (room.Mixes.Count > 0) Head("quest-and-route/difficulty", Line.Of("fort-page/inside/next-quests"));
        List<Control> mixes = [];
        foreach (MixView mix in room.Mixes.AsEnumerable())
        {
            MixRow row = new(_kit, mix, () => _playing.Does(new SetMix(mix.Mix)));
            AddChild(row);
            mixes.Add(row);
            Lie(row, new(0, y, Size.X, high));
            y += high + Gap;
        }
        if (mixes.Count > 0) _openings.Add(new("war-room/next-quests", Line.Of("fort-page/new/next-quests"), mixes));
        if (room.Wanted is { } times)
        {
            Head("quest-and-route/target", Line.Of("fort-page/inside/hunt-for"));
            _openings.Add(new("war-room/hunt-for", Line.Of("fort-page/new/hunt-for"), Wishes($"×{times}", Colours.Good, wish => wish.IsWanted, wish => new LookFor(wish.Kind, !wish.IsWanted))));
        }
        if (room.Unwanted is { } less)
        {
            Head("upgrades-of-their-own/do-not-drop", Line.Of("fort-page/inside/do-not-drop"));
            _openings.Add(new("war-room/do-not-drop", Line.Of("fort-page/new/do-not-drop"), Wishes(Numbers.Percent(-less), Colours.Bad, wish => wish.IsUnwanted, wish => new DoNotLookFor(wish.IsUnwanted ? null : wish.Kind))));
        }

        void Head(string sign, Line says)
        {
            y += HeadGap;
            Icon icon = new(_kit, sign, null) { CustomMinimumSize = Vector2.Zero };
            AddChild(icon);
            Lie(icon, new(0, y, HeadHigh - 4, HeadHigh - 4));
            Words words = new(_kit, says, TextSize.Strong, Weight.Heavy);
            AddChild(words);
            Lie(words, new(HeadHigh + 8, y, Size.X - HeadHigh - 8, HeadHigh - 4));
            y += HeadHigh;
        }

        List<Control> Wishes(string strong, Color ink, Func<WishView, bool> isSo, Func<WishView, Command> does)
        {
            float wide = (Size.X - (room.Wishes.Count - 1) * Gap) / room.Wishes.Count, x = 0;
            List<Control> tiles = [];
            foreach (WishView wish in room.Wishes.AsEnumerable())
            {
                WishTile tile = new(_kit, wish.Kind, isSo(wish) ? strong : null, ink, () => _playing.Does(does(wish)));
                AddChild(tile);
                tiles.Add(tile);
                Lie(tile, new(x, y, wide, WishHigh));
                x += wide + Gap;
            }
            y += WishHigh + Gap;
            return tiles;
        }
    }

    // So high that what is left below them has its place too.
    private static float MixHighOf(WarRoomView room, float free)
    {
        const float Head = HeadGap + HeadHigh;
        int wishes = (room.Wanted is null ? 0 : 1) + (room.Unwanted is null ? 0 : 1);
        return Math.Clamp((free - Head - wishes * (Head + WishHigh + Gap)) / Math.Max(1, room.Mixes.Count) - Gap, LeastMixHigh, MixHigh);
    }

    /// <summary>The way to the board, and what this room adds to every quest.</summary>
    /// <returns>How far down the rest begins.</returns>
    private float Quests(WarRoomView room)
    {
        bool isAlone = room.Mixes.Count == 0 && room.Wanted is null && room.Unwanted is null;
        WordButton quests = new(_kit, Line.Of("fort-page/menu/quests"), () => _goes(Goes.Quests), Deed.Main, isAlone ? ButtonSize.Onward : ButtonSize.Large, icon: "menus-and-layers/quests");
        Vector2 size = quests.CustomMinimumSize with { X = Math.Max(quests.CustomMinimumSize.X, QuestsWide) };
        // With nothing else on the sheet it stands in the middle.
        float y = isAlone ? (Size.Y - size.Y - WorthHigh) * .4f : 4;
        AddChild(quests);
        Lie(quests, new(new((Size.X - size.X) / 2, y), size));
        y += size.Y + Gap;
        if (room.Effectiveness != Share.None)
        {
            Words worth = new(_kit, Line.Of("fort-page/inside/quests-worth", ("more", Numbers.Percent(room.Effectiveness))), TextSize.Plain, Weight.Bold) { Ink = room.Effectiveness > Share.None ? Colours.Good : Colours.Bad, Align = HorizontalAlignment.Center, GivesWay = true };
            AddChild(worth);
            Lie(worth, new(0, y, Size.X, WorthHigh));
            y += WorthHigh + Gap;
        }
        return y;
    }

    /// <summary>A plate a quest, in the colour of how hard it is, with its skulls.</summary>
    private sealed partial class MixRow : Pressable
    {
        private const float Edge = 12, Between = 8, Skull = 30, Sign = 34;
        private static readonly Color[] Hard = [Colours.Rarity(2), Colours.Rarity(3), Colours.Rarity(5), Colours.Bad];
        private readonly MixView _mix;

        public MixRow(KitTools kit, MixView mix, Action does) : base(kit, does)
        {
            _mix = mix;
            Resized += Lay;
        }

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, _mix.IsChosen ? Colours.Good : null);
            if (State is PressState.Under or PressState.Pressed) look.BgColor = Colours.Under.Ground;
            if (_mix.IsChosen) look.SetBorderWidthAll(4);
            DrawStyleBox(look, all);
            if (_mix.IsChosen) Drawn.Of("done").Stamp(this, new(Size.X - Edge - Sign, (Size.Y - Sign) / 2, Sign, Sign), Colours.Good);
            DrawFocus(all.Grow(-5));
        }

        private void Lay()
        {
            const int MostCards = 5;
            foreach (Node old in GetChildren()) old.QueueFree();
            float wide = (Size.X - 2 * Edge - Sign - MostCards * Between) / MostCards, high = Math.Min(MixHigh - 2 * Edge + 4, Size.Y - 8);
            foreach ((int at, int skulls) in _mix.Skulls.Index())
            {
                Board.NailedPlate plate = new(Hard[skulls - 1]) { Position = new(Edge + at * (wide + Between), (Size.Y - high) / 2), Size = new(wide, high) };
                float left = (wide - skulls * Skull) / 2;
                for (int skull = 0; skull < skulls; skull++) plate.AddChild(new Icon(Kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(left + skull * Skull, (high - Skull) / 2), Size = new(Skull, Skull) });
                AddChild(plate);
            }
        }
    }

    /// <summary>A kind of reward; how strongly it is wished stands at its corner.</summary>
    private sealed partial class WishTile : Pressable
    {
        private readonly string? _strong;
        private readonly Color _ink;
        private readonly Icon _sign;
        private readonly Words _name;

        public WishTile(KitTools kit, Key<LootRow> kind, string? strong, Color ink, Action does) : base(kit, does)
        {
            (_strong, _ink) = (strong, ink);
            AddChild(_sign = new(kit, SignOf(kind), null) { CustomMinimumSize = Vector2.Zero });
            AddChild(_name = new(kit, NameOf(kind), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
            if (strong is not null) AddChild(new Words(strong, TextSize.Plain, Weight.Heavy) { Ink = ink, Position = new(10, 4), Size = new(80, 30) });
            Resized += () =>
            {
                const float Side = 66, NameHigh = 32;
                Lie(_sign, new((Size.X - Side) / 2, 12, Side, Side));
                Lie(_name, new(6, Size.Y - NameHigh - 4, Size.X - 12, NameHigh));
            };
        }

        public override void _Draw()
        {
            StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, _strong is null ? null : _ink);
            if (_strong is not null)
            {
                look.BgColor = Colours.Card.Lerp(_ink, .14f);
                look.SetBorderWidthAll(4);
            }
            else if (State is PressState.Under or PressState.Pressed) look.BgColor = Colours.Under.Ground;
            DrawStyleBox(look, new(Vector2.Zero, Size));
            DrawFocus(new(Vector2.Zero, Size));
        }

        private static Line NameOf(Key<LootRow> kind) => kind.Name switch
        {
            "recruit" => Line.Of("fort-page/inside/reward/recruit"),
            "captive" => Line.Of("fort-page/inside/reward/captive"),
            "relic" => Line.Of("fort-page/inside/reward/relic"),
            "goods" => Line.Of("fort-page/inside/reward/goods"),
            _ => throw new ArgumentOutOfRangeException(nameof(kind)),
        };

        private static string SignOf(Key<LootRow> kind) => kind.Name switch { "relic" => "menus-and-layers/relics", "goods" => "menus-and-layers/goods", var name => "prizes-and-items/" + name };
    }
}
