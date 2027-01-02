using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.People.Relics;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// The drawer of a side quest (picture quest-6-side-quest), in from the left edge: who could go, as cards with what each would earn; goods with what would be
/// left of them; or the relics that would do. A press sends them and closes it; pressed again they stay at home.
/// </summary>
/// <param name="stock">What the fort's page knows of a good.</param>
internal sealed partial class SideDrawer(KitTools kit, Playing playing, Func<Key<Good>, GoodView?> stock, Action closes) : Screen<SideDrawerView>
{
    public const float Wide = 626;
    private const float Edge = 16, HeadHigh = 62, FootHigh = 78, CloseSide = BoardPage.CloseSide;
    private const int Across = 4;
    private readonly Control _below = new() { MouseFilter = MouseFilterEnum.Pass };
    private PickerBar? _bar;
    private ScrollList? _list;
    private PickedBy _by = PickedBy.Everybody;
    private Seq<CanGoView> _shown = [];

    public Id<SideQuest>? Id => HasView ? View.Quest.Id : null;

    public override void _Ready()
    {
        MouseFilter = MouseFilterEnum.Stop;
        Resized += () => { if (HasView) Build(); };
    }

    protected override void Lay(SideDrawerView? before)
    {
        if (before?.Quest.Id != View.Quest.Id) _by = PickedBy.Everybody with { Sort = View.Quest.Wants switch { WantView.Merc merc => BySkill(merc.Skill), WantView.Captive captive => BySkill(captive.Skill), _ => SortBy.Level } };
        Build();

        static SortBy BySkill(Key<Units.Skill> skill) => new(SortKind.Skill, skill.Name);
    }

    private void Build()
    {
        if (Size.Y <= 0) return;
        foreach (Node old in GetChildren())
        {
            RemoveChild(old);
            if (old != _below) old.QueueFree();
        }
        foreach (Node old in _below.GetChildren()) old.QueueFree();
        (_bar, _list) = (null, null);
        AddChild(new Ornament(kit, "selector-sheet") { Size = Size });
        AddChild(_below);
        (_below.Position, _below.Size) = (new(Edge, HeadHigh + 12), new(Size.X - 2 * Edge, Size.Y - HeadHigh - FootHigh - 18));
        Rect2 head = new(Edge, 8, Size.X - 2 * Edge - CloseSide - 8, PickerBar.High);
        switch (View.Quest.Wants)
        {
            case WantView.Goods goods: Title(goods.Name, head); Goods(goods); break;
            case WantView.Relic relic: Title(relic.Name, head); Relics(); break;
            default: People(head); break;
        }
        Foot();
        AddChild(new SignButton(kit, "cross", Line.Of("kit/close"), closes) { Position = new(Size.X - Edge - CloseSide, 9), Size = new(CloseSide, CloseSide) });
    }

    private void Title(Line says, Rect2 where) => AddChild(new Words(kit, says, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Position = where.Position + new Vector2(6, 0), Size = where.Size });

    private void People(Rect2 head)
    {
        bool isCaptives = View.Quest.Wants is WantView.Captive;
        _bar = new(kit, isCaptives ? Picking.OfWanted : Picking.OfLent, () => View.Who.Select(one => one.Who).ToSeq(), _below, by => { _by = by; Fill(); }, asCards: null) { Position = head.Position, Size = head.Size };
        AddChild(_bar);
        _list = new(kit, GoesCard.HighOf(isCaptives), () => new GoesCard(kit, Pick), (card, at) => ((GoesCard)card).Show(_by.Sort, _shown[at]), Line.Of("people/nobody")) { Columns = Across, Gap = 10, Size = _below.Size };
        _below.AddChild(_list);
        Fill();
    }

    private void Fill()
    {
        Dictionary<Id<Units.Unit>, CanGoView> goes = View.Who.ToDictionary(one => one.Who.Unit);
        // Whoever can't go stands behind those who can, however the list is sorted.
        _shown = View.Who.Select(one => one.Who).ToSeq().By(_by).Select(who => goes[who.Unit]).OrderBy(one => one.WhyNot is null || one.IsPromised ? 0 : 1).ToSeq();
        _bar?.Show(_by, isCards: true, _shown.Count, View.Who.Count);
        _list?.Show(_shown.Count);
    }

    private void Pick(CanGoView who)
    {
        if (playing.Does(who.Does) && !who.IsPromised) closes();
    }

    private void Relics()
    {
        const float Gold = 124, High = 80;
        ScrollList list = new(kit, High, () => new RelicGoes(kit, Gold, one => { if (playing.Does(one.Does) && !one.IsPromised) closes(); }), (row, at) => ((RelicGoes)row).Show(View.Relics[at]), Line.Of("board/no-such-relic")) { Size = _below.Size };
        _below.AddChild(list);
        list.Show(View.Relics.Count);
    }

    private void Goods(WantView.Goods goods)
    {
        const float Side = 190, Row = 52;
        GoodView? now = stock(goods.Good);
        float middle = _below.Size.X / 2, y = 30;
        Put(new Icon(kit, "goods/" + goods.Good, null), new(middle - Side / 2, y, Side, Side));
        Put(new Words("×" + Numbers.Rounded(goods.HowMuch), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center }, new(0, y + Side + 4, _below.Size.X, 54));
        y += Side + 78;
        bool isEnough = goods.Stock >= goods.HowMuch;
        Amount left = isEnough ? goods.Stock - goods.HowMuch : goods.Stock;
        Change("menus-and-layers/goods", Line.Of("board/in-stock"), Numbers.Rounded(goods.Stock), isEnough ? Numbers.Rounded(left) : null);
        // How long it lasts, if every week were like this one.
        if (now is { Change: var change } && change < Amount.Zero) Change("time/weeks-left", Line.Of("board/lasts"), Lasts(goods.Stock), isEnough ? Lasts(left) : null);
        if (View.Delivers is not { } delivers) return;
        bool isDone = View.Quest.State == SideState.Promised;
        WordButton button = new(kit, Line.Of(isDone ? "board/take-back" : "board/deliver"), Deliver, isDone ? Deed.Plain : Deed.Main, ButtonSize.Large, "buttons/deliver-goods") { WhyNot = View.WhyNotDeliver is { } why ? [why] : [] };
        float wide = button.CustomMinimumSize.X;
        _below.AddChild(button);
        (button.Position, button.Size) = (new(middle - wide / 2, y + 24), new(wide, (float)ButtonSize.Large));

        void Deliver()
        {
            if (playing.Does(delivers) && !isDone) closes();
        }

        string Lasts(Amount of) => kit.Book.Say(new Line("board/weeks", [new("weeks", Amount.Of((int)(of.Hundredths / -now.Change.Hundredths)))]));

        void Change(string sign, Line says, string before, string? after)
        {
            Put(new Icon(kit, sign, null), new(40, y + 4, 44, 44));
            Put(new Words(kit, says, TextSize.Strong, Weight.Bold) { GivesWay = true }, new(98, y, 200, Row));
            Put(new Words(after is null ? before : $"{before} → {after}", TextSize.Heading, Weight.Heavy) { GivesWay = true, Align = HorizontalAlignment.Right, Ink = isEnough ? Colours.Ink : Colours.Bad }, new(300, y, _below.Size.X - 340, Row));
            y += Row;
        }

        void Put(Control part, Rect2 where)
        {
            part.CustomMinimumSize = Vector2.Zero;
            _below.AddChild(part);
            (part.Position, part.Size) = (where.Position, where.Size);
        }
    }

    private void Foot()
    {
        float y = Size.Y - FootHigh + 2;
        WordButton another = new(kit, Line.Of("board/turn-down"), () => playing.Does(new TurnDown(View.Quest.Id)), icon: "buttons/random", price: ("company-numbers/gold", View.AnotherCosts)) { WhyNot = View.WhyNoOther is { } why ? [why] : [] };
        AddChild(another);
        (another.Position, another.Size) = (new(Edge + 4, y), another.CustomMinimumSize);
        if (View.Xp <= Amount.Zero) return;
        string xp = Numbers.Change(View.Xp);
        float wide = Words.WidthOf(xp, TextSize.Heading, Weight.Heavy) + 4;
        AddChild(new Icon(kit, "company-numbers/experience", Line.Of("board/experience")) { CustomMinimumSize = Vector2.Zero, Position = new(Size.X - Edge - wide - 60, y + 4), Size = new(50, 50) });
        AddChild(new Words(xp, TextSize.Heading, Weight.Heavy) { Position = new(Size.X - Edge - wide - 6, y + 6), Size = new(wide, 46) });
    }
}

/// <summary>A relic that would do, and what is paid for it.</summary>
internal sealed partial class RelicGoes : Control
{
    private readonly RelicRow _row;
    private readonly Words _pays = new("", TextSize.Strong, Weight.Heavy) { GivesWay = true };
    private readonly Icon _gold;
    private readonly DoneStamp _done = new() { Size = new(44, 44) };
    private RelicCanGoView? _of;

    public RelicGoes(KitTools kit, float gold, Action<RelicCanGoView> picks)
    {
        MouseFilter = MouseFilterEnum.Pass;
        _row = new(kit, _ => picks(_of!));
        _gold = new(kit, "company-numbers/gold", null) { CustomMinimumSize = Vector2.Zero, Size = new(36, 36) };
        foreach (Control part in new Control[] { _row, _gold, _pays, _done }) AddChild(part);
        Resized += () =>
        {
            _row.Size = new(Size.X - gold, Size.Y);
            (_gold.Position, _pays.Position, _pays.Size) = (new(Size.X - gold + 8, (Size.Y - 36) / 2), new(Size.X - gold + 48, (Size.Y - 40) / 2), new(gold - 50, 40));
            _done.Position = new(Size.X - gold - 54, (Size.Y - 44) / 2);
        };
    }

    public void Show(RelicCanGoView of)
    {
        _of = of;
        _row.Show(of.Relic, of.WhyNot, of.IsPromised);
        (_pays.Text, _done.Visible) = (Numbers.Rounded(of.Gold), of.IsPromised);
    }
}
