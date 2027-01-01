using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of the War Room (D-1103 point 2207): how hard the next quests are, which rewards to hunt for, and which one not to drop.</summary>
internal sealed partial class WarRoomSheet : InsideSheet
{
    private const float Gap = 8, MixHigh = 62, HeadHigh = 46, WishHigh = 116;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;

    public WarRoomSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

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
        float y = 4;
        Head("quest-and-route/difficulty", Line.Of("fort-page/inside/next-quests"));
        if (room.Effectiveness != Share.None)
        {
            Words worth = new(_kit, Line.Of("fort-page/inside/quests-worth", ("more", Numbers.Percent(room.Effectiveness))), TextSize.Plain, Weight.Bold) { Ink = room.Effectiveness > Share.None ? Colours.Good : Colours.Bad, Align = HorizontalAlignment.Right, GivesWay = true };
            AddChild(worth);
            Lie(worth, new(Size.X / 2, y - HeadHigh, Size.X / 2, HeadHigh - 4));
        }
        foreach (MixView mix in room.Mixes.AsEnumerable())
        {
            MixRow row = new(_kit, mix, () => _playing.Does(new SetMix(mix.Mix)));
            AddChild(row);
            Lie(row, new(0, y, Size.X, MixHigh));
            y += MixHigh + Gap;
        }
        Head("quest-and-route/target", Line.Of("fort-page/inside/hunt-for"));
        Wishes(room, room.Wanted is { } times ? $"×{times}" : null, Colours.Good, wish => wish.IsWanted, wish => new LookFor(wish.Kind, !wish.IsWanted), new LookFor(room.Wishes[0].Kind, true));
        Head("upgrades-of-their-own/do-not-drop", Line.Of("fort-page/inside/do-not-drop"));
        Wishes(room, room.Unwanted is { } less ? Numbers.Percent(-less) : null, Colours.Bad, wish => wish.IsUnwanted, wish => new DoNotLookFor(wish.IsUnwanted ? null : wish.Kind), new DoNotLookFor(room.Wishes[0].Kind));

        void Head(string sign, Line says)
        {
            y += 6;
            Icon icon = new(_kit, sign, null) { CustomMinimumSize = Vector2.Zero };
            AddChild(icon);
            Lie(icon, new(0, y, HeadHigh - 4, HeadHigh - 4));
            Words words = new(_kit, says, TextSize.Strong, Weight.Heavy);
            AddChild(words);
            Lie(words, new(HeadHigh + 8, y, Size.X - HeadHigh - 8, HeadHigh - 4));
            y += HeadHigh;
        }

        void Wishes(WarRoomView all, string? strong, Color ink, Func<WishView, bool> isSo, Func<WishView, Command> does, Command any)
        {
            float wide = (Size.X - (all.Wishes.Count - 1) * Gap) / all.Wishes.Count, x = 0;
            Line? whyNot = strong is null && _playing.Game() is { } game ? game.Refuse(any)?.Why : null;
            foreach (WishView wish in all.Wishes.AsEnumerable())
            {
                WishTile tile = new(_kit, wish.Kind, isSo(wish) ? strong : null, ink, strong is null, () => _playing.Does(does(wish))) { WhyNot = whyNot is { } why ? [why] : [] };
                AddChild(tile);
                Lie(tile, new(x, y, wide, WishHigh));
                x += wide + Gap;
            }
            y += WishHigh + Gap;
        }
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
            if (mix.WhyNot is { } why) WhyNot = [why];
            Resized += Lay;
        }

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            if (_mix.WhyNot is not null) Dashed.Draw(this, all.Grow(-2), Colours.Low);
            else
            {
                StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, _mix.IsChosen ? Colours.Good : null);
                if (State is PressState.Under or PressState.Pressed) look.BgColor = Colours.Under.Ground;
                if (_mix.IsChosen) look.SetBorderWidthAll(4);
                DrawStyleBox(look, all);
            }
            if (_mix.IsChosen) Drawn.Of("done").Stamp(this, new(Size.X - Edge - Sign, (Size.Y - Sign) / 2, Sign, Sign), Colours.Good);
            DrawFocus(all.Grow(-5));
        }

        private void Lay()
        {
            const int MostCards = 5;
            foreach (Node old in GetChildren()) old.QueueFree();
            float wide = (Size.X - 2 * Edge - Sign - MostCards * Between) / MostCards, high = Size.Y - 2 * Edge + 4;
            foreach ((int at, int skulls) in _mix.Skulls.Index())
            {
                Board.Plate plate = new(Hard[skulls - 1]) { Position = new(Edge + at * (wide + Between), Edge - 2), Size = new(wide, high), Modulate = Colors.White with { A = _mix.WhyNot is null ? 1 : .7f } };
                float left = (wide - skulls * Skull) / 2;
                for (int skull = 0; skull < skulls; skull++) plate.AddChild(new Icon(Kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(left + skull * Skull, (high - Skull) / 2), Size = new(Skull, Skull) });
                AddChild(plate);
            }
            if (_mix.WhyNot is not null) AddChild(new Icon(Kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(Size.X - Edge - Sign, (Size.Y - Sign) / 2), Size = new(Sign, Sign) });
        }
    }

    /// <summary>A kind of reward; how strongly it is wished stands at its corner.</summary>
    private sealed partial class WishTile : Pressable
    {
        private readonly string? _strong;
        private readonly bool _isLocked;
        private readonly Color _ink;
        private readonly Icon _sign;
        private readonly Words _name;

        public WishTile(KitTools kit, Key<LootRow> kind, string? strong, Color ink, bool isLocked, Action does) : base(kit, does)
        {
            (_strong, _ink) = (strong, ink);
            _isLocked = isLocked;
            AddChild(_sign = new(kit, SignOf(kind), null) { CustomMinimumSize = Vector2.Zero, IsGrey = isLocked });
            AddChild(_name = new(kit, NameOf(kind), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = isLocked ? Colours.Faint : Colours.Ink });
            if (isLocked) AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(8, 8), Size = new(32, 32) });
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
            if (_isLocked)
            {
                Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Low);
                DrawFocus(new(Vector2.Zero, Size));
                return;
            }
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
