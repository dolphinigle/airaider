using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of the Arsenal: every battle item, there or locked, for everybody and then a row a combat skill. Only to be read (D-1103 point 2970): it is opened under Upgrades, and packed with the squad.</summary>
internal sealed partial class ArsenalSheet : InsideSheet
{
    private const float Gap = 10, HeadHigh = 52, SignsWide = 74, MostHigh = 142;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;

    public ArsenalSheet(KitTools kit, Playing playing)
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
        if (Size.X <= 0 || view.Arsenal is not { } room) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        float y = 4;
        if (room.Fewer > Share.None)
        {
            Put(new Words(_kit, Line.Of("fort-page/inside/items-take-fewer", ("fewer", room.Fewer)), TextSize.Strong, Weight.Heavy) { GivesWay = true, Ink = Colours.Good }, new(0, y, Size.X, HeadHigh - 8));
            y += HeadHigh;
        }
        // For everybody a row a tier, then those for one combat skill.
        IGrouping<(string Skill, int Tier), ArsenalItem>[] rows = [.. room.Items.AsEnumerable().GroupBy(item => item.OnlyFor is { } only ? (only.Name, 0) : ("", item.Tier))
            .OrderBy(row => row.Key.Item1 switch { "" => 0, "melee" => 1, "ranged" => 2, "magic" => 3, _ => 4 }).ThenBy(row => row.Key.Item2)];
        float high = Math.Min(MostHigh, (Size.Y - y - (rows.Length - 1) * Gap) / rows.Length);
        foreach (IGrouping<(string Skill, int Tier), ArsenalItem> row in rows)
        {
            const float Side = 58;
            if (row.Key.Skill.Length == 0)
            {
                Put(new TierBanner(row.Key.Tier, 34), new(18, y + 4, 34, 44));
                Put(new Icon(_kit, "buttons/everyone", Line.Of("fort-page/inside/for-everybody")), new(8, y + high - Side - 4, Side, Side));
            }
            else
            {
                Key<Skill> skill = new(row.Key.Skill);
                Put(new Icon(_kit, Signs.Of(skill), Line.Of($"units/skills/{skill}/name")), new(8, y + (high - Side) / 2, Side, Side));
            }
            float wide = (Size.X - SignsWide - (row.Count() - 1) * Gap) / row.Count(), x = SignsWide;
            foreach (ArsenalItem item in row)
            {
                ItemCard card = new(_kit, item, () => _playing.AsksOf(new Topic.OfBattleItem(item.Item)));
                AddChild(card);
                Lie(card, new(x, y, wide, high));
                x += wide + Gap;
            }
            y += high + Gap;
        }

        void Put(Control part, Rect2 where)
        {
            part.CustomMinimumSize = Vector2.Zero;
            AddChild(part);
            Lie(part, where);
        }
    }

    /// <summary>Its picture, what it beats or is made of, and its name; what it does stands in its tip and in its popup.</summary>
    private sealed partial class ItemCard : Pressable
    {
        private readonly ArsenalItem _item;
        private readonly Icon _picture;
        private readonly Icon? _beats;
        private readonly Icon? _lock;
        private readonly Words _name;
        private readonly Words _says;

        public ItemCard(KitTools kit, ArsenalItem item, Action opens) : base(kit, opens)
        {
            _item = item;
            IEnumerable<string> says = item.About.AsEnumerable().Select(kit.Book.Say);
            if (item.Beats is { } beats) says = says.Prepend(kit.Book.Say(Line.Of("board/beats", ("mod", beats.Name))));
            Tip = new(item.Name, Line.Of("fort-page/inside/item-says", ("does", string.Join(". ", says)), ("goods", string.Join(", ", item.Goods.AsEnumerable().Select(good => kit.Book.Say(good.Name))))));
            AddChild(_picture = new(kit, "battle-items/" + item.Item, null) { CustomMinimumSize = Vector2.Zero, IsGrey = !item.IsOpen });
            if (item.Beats is { } mod) AddChild(_beats = new(kit, "quest-and-elite-mods/" + mod.Key, null) { CustomMinimumSize = Vector2.Zero, IsGrey = !item.IsOpen });
            // Beside what it beats only that word; what else it does stands in its tip.
            string beside = item.Beats is null ? string.Join(". ", item.About.AsEnumerable().Select(kit.Book.Say)) : kit.Book.Say(Line.Of("fort-page/inside/beats"));
            AddChild(_says = new(beside, TextSize.Small, item.Beats is null ? Weight.Bold : Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = !item.IsOpen ? Colours.Faint : item.Beats is null ? Colours.Ink : Colours.Good });
            if (!item.IsOpen) AddChild(_lock = new(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero });
            AddChild(_name = new(kit, item.Name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = item.IsOpen ? Colours.Ink : Colours.Faint });
            Resized += Place;
        }

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            if (_item.IsOpen)
            {
                StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, Colours.Tier(_item.Tier));
                look.SetBorderWidthAll(3);
                DrawStyleBox(look, all);
            }
            else Dashed.Draw(this, all.Grow(-2), Colours.Tier(_item.Tier));
            DrawFocus(all.Grow(-5));
        }

        private void Place()
        {
            const float NameHigh = 42, Edge = 6, Lock = 34, Word = 24;
            float side = Math.Min(Size.Y - NameHigh - 2 * Edge, (Size.X - 3 * Edge) * (_beats is null ? .45f : .55f)), rest = Size.X - side - 3 * Edge, left = Edge + side;
            Lie(_picture, new(Edge, Edge + (Size.Y - NameHigh - 2 * Edge - side) / 2, side, side));
            if (_beats is null) Lie(_says, new(left, Edge, rest, Size.Y - NameHigh - 2 * Edge));
            else
            {
                float small = Math.Min(rest, Size.Y - NameHigh - Edge - Word - 2);
                Lie(_says, new(left, Edge - 2, rest, Word));
                Lie(_beats, new(left + (rest - small) / 2, Edge + Word - 2, small, small));
            }
            if (_lock is not null) Lie(_lock, new((Size.X - Lock) / 2, (Size.Y - NameHigh - Lock) / 2 + Edge, Lock, Lock));
            Lie(_name, new(Edge, Size.Y - NameHigh - 3, Size.X - 2 * Edge, NameHigh));
        }
    }
}
