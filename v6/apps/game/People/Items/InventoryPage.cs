using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Relics;
using Misfits.Game.Screens;
using Misfits.Relics;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People.Items;

/// <summary>
/// The Inventory (concept-art.md): at the left what lies there, in the middle the item in hand, at the right who could get it, or which relic. It is used in the
/// middle of the page: whoever gets it stands there, and what came of it is seen on them.
/// </summary>
internal sealed partial class InventoryPage : Control, IOpenPage
{
    private const float Left = 36, Middle = 682, MiddleWide = 572, Right = 1278, RightWide = 618, Top = 62, HeadHigh = 176, SceneTop = 246, PlateTop = 664, PlateHigh = 290, UseTop = 970;
    private const int InARow = 6;
    /// <summary>How much of the sides is seen while something is used.</summary>
    private const float Dimmed = .35f;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly Control _sides = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly LongSheet _shelves = new();
    private readonly PickerBar _picker;
    private readonly ScrollList _people, _relics;
    private readonly Words _heading, _empty;
    private readonly ItemHead _head;
    private readonly UseScene _scene;
    private readonly UsePlate _plate;
    private readonly List<ShelfLine> _lines = [];
    private readonly Cover _cover;
    private WordButton? _use, _sell;
    private Seq<ItemView> _items = [];
    private ItemView? _item;
    private Seq<UserView> _all = [], _users = [];
    private Seq<RelicUserView> _forRelics = [];
    private PickedBy _by = PickedBy.Everybody;
    private Id<Unit>? _who;
    private UseWay? _way;
    private RelicUserView? _relic;
    private (ItemView Item, Id<Relic> Relic)? _asked;
    private Moment _moment;

    private enum Moment { Chooses, Plays, IsOver }

    /// <param name="asked">It opens with this orb in hand and the relic picked.</param>
    public InventoryPage(KitTools kit, OpenThings open, Playing playing, Action<Goes> goes, Action closes, (ItemView Item, Id<Relic> Relic)? asked = null)
    {
        (_asked, _item) = (asked, asked?.Item);
        (_kit, _open, _playing) = (kit, open, playing);
        _bar = new(kit, goes);
        _picker = new(kit, Picking.OfPupils, () => _all.Select(user => user.Who).ToSeq(), _sides, by => { _by = by; ShowUsers(); }, asCards: null) { IsNarrow = true };
        _people = new(kit, UserRow.High, () => new UserRow(kit, person => Pick(person.Unit)), (row, at) => ((UserRow)row).Show(_users[at], _users[at].Who.Unit == _who), Line.Of("inventory/nobody")) { Gap = 6 };
        _relics = new(kit, UserRow.High, () => new RelicRow(kit, relic => Pick(_forRelics.First(one => one.Relic == relic))), (row, at) => ((RelicRow)row).Show(_forRelics[at].Relic, _forRelics[at].Way.WhyNot, _forRelics[at] == _relic), Line.Of("inventory/no-relic")) { Gap = 6 };
        _heading = new("", TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true };
        _empty = new(kit, Line.Of("inventory/empty"), TextSize.Strong) { Wraps = true, Ink = Colours.Faint, Align = HorizontalAlignment.Center };
        (_head, _scene, _plate) = (new(kit), new(kit), new(kit, way => { _way = way; ShowWay(); }));
        _cover = new(GoOn) { Visible = false };
        Lie(_sides, new Icon(kit, "menus-and-layers/items", null), new(Left, Top, 52, 52));
        Lie(_sides, new Words(kit, Line.Of("inventory/title"), TextSize.Title, Weight.Heavy) { IsSign = true }, new(Left + 64, Top, 400, 52));
        Lie(_sides, _shelves, new(Left - 4, Top + 66, Middle - Left - 12, 1080 - Top - 66));
        Lie(_sides, _heading, new(Right, Top, RightWide - 70, 50));
        Lie(_sides, _picker, new(Right, Top + 58, RightWide, PickerBar.High));
        Lie(_sides, _people, new(Right, Top + 122, RightWide, 1080 - Top - 130));
        Lie(_sides, _relics, new(Right, Top + 66, RightWide, 1080 - Top - 74));
        AddChild(_sides);
        Lie(this, _head, new(Middle, Top, MiddleWide, HeadHigh));
        Lie(this, _scene, new(Middle, SceneTop, MiddleWide, PlateTop - SceneTop));
        Lie(this, _plate, new(Middle, PlateTop, MiddleWide, PlateHigh));
        Lie(this, _empty, new(Middle, 420, MiddleWide, 120));
        AddChild(_cover);
        SignButton close = new(kit, "cross", Line.Of("kit/close"), closes, 50);
        Lie(this, close, new(Right + RightWide - 50, Top, 50, 50));
        AddChild(_bar);
    }

    /// <summary>For the trial: what is in hand, and who gets it.</summary>
    internal void Take(string kind, bool isPicked)
    {
        if (_items.FirstOrDefault(item => item.Kind == kind) is not { } item) return;
        Take(item);
        _kit.Turns.Finish(this);
        if (!isPicked) return;
        if (_users is [{ WhyNot: null } first, ..]) Pick(first.Who.Unit);
        else if (_forRelics is [{ Way.WhyNot: null } relic, ..]) Pick(relic);
    }

    public override void _Ready()
    {
        Resized += Lay;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        foreach (float x in new[] { Middle - 14, Right - 14 }) DrawRect(new(x, Top + 8, 2, Size.Y - Top - 34), Colours.Low with { A = .5f });
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        // What just came of a use is seen to its end first.
        if (_moment == Moment.Chooses) ShowGame();
    }

    public bool StepBack()
    {
        if (_moment != Moment.Chooses)
        {
            GoOn();
            return true;
        }
        if (_who is null && _relic is null) return false;
        PickNobody();
        ShowUsers();
        ShowWay();
        return true;
    }

    private void ShowGame()
    {
        if (_playing.Game() is not { } game) return;
        Seq<ItemView> items = game.InventoryPage();
        if (items != _items) LayShelves(items);
        Take(_items.FirstOrDefault(item => IsSame(item, _item)) ?? _items.FirstOrDefault());
    }

    /// <summary>The same kind of thing, though there are fewer of it now.</summary>
    private static bool IsSame(ItemView one, ItemView? other) => other is not null && one.Kind == other.Kind && one.Star == other.Star && one.Skill == other.Skill;

    private void LayShelves(Seq<ItemView> items)
    {
        const float Head = 40;
        float was = _shelves.At;
        _items = items;
        _lines.Clear();
        List<Control> parts = [];
        foreach (IGrouping<ItemFamily, ItemView> family in items.GroupBy(item => item.Family))
        {
            parts.Add(new Words(_kit, NameOf(family.Key), TextSize.Plain, Weight.Heavy) { Ink = Colours.Low, Size = new(600, Head) });
            foreach (ItemView[] row in family.Chunk(InARow))
            {
                ShelfLine line = new(_kit, row, item => { PickNobody(); Take(item); }) { Size = new(600, ItemTile.Whole.Y + ShelfLine.Gap) };
                _lines.Add(line);
                parts.Add(line);
            }
        }
        _shelves.Show(parts);
        _shelves.ScrollTo(was);
    }

    private static Line NameOf(ItemFamily family) => family switch
    {
        ItemFamily.Healing => Line.Of("inventory/family/healing"),
        ItemFamily.Stars => Line.Of("inventory/family/stars"),
        ItemFamily.Books => Line.Of("inventory/family/books"),
        ItemFamily.NewSkills => Line.Of("inventory/family/new-skills"),
        ItemFamily.Changes => Line.Of("inventory/family/changes"),
        _ => Line.Of("inventory/family/orbs"),
    };

    private void Take(ItemView? item)
    {
        _item = item;
        foreach (ShelfLine line in _lines) line.Picked = item;
        (_empty.Visible, _head.Visible, _scene.Visible, _plate.Visible) = (item is null, item is not null, item is not null, item is not null);
        (_picker.Visible, _people.Visible, _relics.Visible, _heading.Visible) = (item is { IsForRelics: false }, item is { IsForRelics: false }, item is { IsForRelics: true }, item is not null);
        if (item is null)
        {
            Buttons();
            return;
        }
        _heading.Text = _kit.Book.Say(item.IsForRelics ? Line.Of("inventory/relics") : Line.Of("inventory/who"));
        _head.Show(item);
        ShowWay();
        // To ask for everybody takes its time.
        _kit.Turns.Forget(this);
        _kit.Turns.Take(this, () =>
        {
            if (_playing.Game() is not { } game) return;
            _all = item.IsForRelics ? [] : game.UsersOf(item);
            _forRelics = item.IsForRelics ? game.RelicsFor(item) : [];
            if (_who is { } who && _all.FirstOrDefault(user => user.Who.Unit == who) is not { WhyNot: null }) PickNobody();
            ShowUsers();
            ShowWay();
            if (_asked is { } asked && _forRelics.FirstOrDefault(one => one.Relic.Relic == asked.Relic) is { Way.WhyNot: null } relic) Pick(relic);
            _asked = null;
        });
    }

    private void ShowUsers()
    {
        _users = _all.Select(user => user.Who).ToSeq().By(_by).Select(person => _all.First(user => user.Who == person)).OrderBy(user => user.WhyNot is not null).ToSeq();
        _picker.Show(_by, isCards: false, _users.Count, _all.Count);
        _people.Show(_users.Count);
        _relics.Show(_forRelics.Count);
    }

    private void PickNobody() => (_who, _way, _relic) = (null, null, null);

    private void Pick(Id<Unit> who)
    {
        (_who, _way) = (who, _all.First(user => user.Who.Unit == who).Ways[0]);
        _people.Show(_users.Count);
        ShowWay();
    }

    private void Pick(RelicUserView relic)
    {
        (_relic, _way) = (relic, relic.Way);
        _relics.Show(_forRelics.Count);
        ShowWay();
    }

    /// <summary>Whoever is picked, and what the item would do for them.</summary>
    private void ShowWay()
    {
        if (_item is not { } item) return;
        if (_relic is { } relic)
        {
            _scene.Show(relic.Relic);
            _plate.Show(relic.Relic);
        }
        else if (_who is { } who && _way is { } way && _all.FirstOrDefault(user => user.Who.Unit == who) is { } user)
        {
            _scene.Show(user.Who, item.Family == ItemFamily.Healing ? "sad" : "idle");
            _plate.Show(user.Ways, way);
        }
        else
        {
            _scene.Show(item);
            _plate.Ask(item.IsForRelics ? Line.Of("inventory/which-relic") : Line.Of("inventory/who"));
        }
        Buttons();
    }

    private void Buttons()
    {
        _use?.QueueFree();
        _sell?.QueueFree();
        (_use, _sell) = (null, null);
        if (_item is not { } item) return;
        _use = new(_kit, _moment == Moment.Chooses ? Line.Of("inventory/use") : Line.Of("inventory/continue"), () => { if (_moment == Moment.Chooses) Use(); else GoOn(); }, Deed.Main, ButtonSize.Large)
        {
            WhyNot = _moment == Moment.Chooses && _way is null ? [item.IsForRelics ? Line.Of("inventory/which-relic") : Line.Of("inventory/who")] : [],
            Visible = _moment != Moment.Plays,
        };
        Lie(this, _use, new(Middle + 86, UseTop, MiddleWide - 172, 72));
        if (_moment != Moment.Chooses) return;
        _sell = new(_kit, Line.Of("inventory/sell"), () => Sell(item), Deed.Plain, ButtonSize.Small, price: ("company-numbers/gold", item.Price));
        float wide = _sell.CustomMinimumSize.X;
        Lie(this, _sell, new(Middle + MiddleWide - wide, SceneTop, wide, 46));
    }

    private void Sell(ItemView item) => Dialog.Ask(_kit, _open, new(Line.Of("inventory/sell-title", ("item", item.Name)), Line.Of("inventory/sell-says", ("gold", item.Price)), Line.Of("inventory/sell"))
    {
        Stays = Line.Of("inventory/sell-keep"),
        Picture = new Icon(_kit, ItemLook.SignOf(item), null),
    }, () => _playing.Does(item.Sells));

    private void Use()
    {
        if (_way is not { } way || _playing.Game() is not { } game) return;
        BeforeUse? before = game.BeforeUse(way);
        // The moment is set first: the game tells of itself as soon as it is done.
        _moment = Moment.Plays;
        if (!_playing.Does(way.Does))
        {
            _moment = Moment.Chooses;
            return;
        }
        Seq<MayView> came = game.WhatCame(before, way);
        (_cover.Visible, _sides.Modulate) = (true, new(1, 1, 1, Dimmed));
        Buttons();
        if (_who is { } who) _scene.Show(game.PersonView(who), "surprised");
        _plate.Play(came, () => Over(game, came));
    }

    private void Over(Reading game, Seq<MayView> came)
    {
        _moment = Moment.IsOver;
        bool isBad = came.All(may => may.IsLoss);
        if (_who is { } who) _scene.Show(game.PersonView(who), isBad ? "sad" : "celebrate");
        else if (_relic is { } relic && game.RelicsFor(_item!).Select(one => one.Relic).FirstOrDefault(one => one.Relic == relic.Relic.Relic) is { } now)
        {
            _scene.Show(now);
            _plate.Show(now);
        }
        _kit.Sound(isBad ? "deny" : "confirm");
        Buttons();
        _use?.GrabFocus();
    }

    /// <summary>A press while something is used goes to its end; the next one back to the page.</summary>
    private void GoOn()
    {
        if (_moment == Moment.Plays)
        {
            _plate.Skip();
            return;
        }
        (_moment, _cover.Visible, _sides.Modulate) = (Moment.Chooses, false, Colors.White);
        PickNobody();
        ShowGame();
    }

    private void Lay()
    {
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_cover.Position, _cover.Size) = (new(0, TopBar.High), new(Size.X, Size.Y - TopBar.High));
        QueueRedraw();
    }

    private static void Lie(Control on, Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        on.AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>Over the page while something is used: a press anywhere goes on.</summary>
    private sealed partial class Cover(Action goesOn) : Control
    {
        public override void _GuiInput(InputEvent happened)
        {
            if (happened is not InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Left }) return;
            AcceptEvent();
            goesOn();
        }
    }
}
