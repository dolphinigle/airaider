using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fortune;

/// <summary>
/// Where everything unopened waits (concept-art.md, "Fortune"): the best five, which open together, on large cards; the rest below. Nothing waiting, one line says where more comes from.
/// </summary>
internal sealed partial class FortunePage : Control, IOpenPage
{
    private const float Wide = 1920, Strip = 57, Edge = 92, CardsTop = 203, CardStep = 350, RestTop = 756, RestStep = 226, DeedLeft = 1352, DeedWide = 440;
    private const int MostBelow = 5;

    /// <summary>The brown one of the accepted picture.</summary>
    private static readonly CarvingOf Carved = CarvingOf.Building("mage-tower", 5);

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Seq<Id<Find>>> _opens;
    private readonly Action _whoStays;
    private readonly TopBar _bar;
    private readonly SignButton _back;
    /// <summary>Laid out for 1920 x 1080, in the middle of whatever is there.</summary>
    private readonly Control _sheet = new() { MouseFilter = MouseFilterEnum.Ignore }, _finds = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Carving _left, _right;
    private FortuneView? _shown;

    /// <param name="opens">These, together.</param>
    public FortunePage(KitTools kit, Playing playing, Action<Seq<Id<Find>>> opens, Action whoStays, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _opens, _whoStays) = (kit, playing, opens, whoStays);
        _bar = new(kit, goes);
        _back = WayBack.Of(kit, closes);
        (_left, _right) = (new(kit, Carved, Strip, isMirrored: false), new(kit, Carved, Strip, isMirrored: true));
        Lie(new Woodcut("fortune-procession"), new(1010, 58, 800, 140));
        PrintedBox wheel = new("fortune-wheel", 116);
        Lie(wheel, new(new(162, TopBar.High + 12), wheel.CustomMinimumSize));
        Lie(new Words(kit, Line.Of("fortune/title"), TextSize.Key, Weight.Heavy) { IsSign = true }, new(280, TopBar.High + 32, 600, 76));
        _sheet.AddChild(_finds);
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _left, _right, _sheet, _back, _bar }) AddChild(part);
        Resized += Place;
        Place();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.FortuneView() is not { } view || view == _shown) return;
        _shown = view;
        foreach (Node old in _finds.GetChildren()) old.QueueFree();
        LayFinds(view);
        LayDeeds(view);
    }

    public bool StepBack() => false;

    private void LayFinds(FortuneView view)
    {
        if (view.Finds.Count == 0) Put(new Words(_kit, Line.Of("fortune/nothing"), TextSize.Strong, Weight.Bold) { Ink = Colours.Faint }, new(Edge, CardsTop, 900, 40));
        foreach ((int at, FindView find) in view.Finds.Take(view.AtOnce).Index()) Lay(find, isLarge: true, new(Edge + at * CardStep, CardsTop));
        FindView[] rest = [.. view.Finds.Skip(view.AtOnce)];
        foreach ((int at, FindView find) in rest.Take(MostBelow).Index())
        {
            Vector2 corner = new(Edge + at * RestStep, RestTop);
            Lay(find, isLarge: false, corner);
            Put(SourceOf(find), new(corner + new Vector2(-8, FindCard.Small.Y + 12), new(FindCard.Small.X + 16, 36)));
        }
        if (rest.Length > MostBelow)
            Put(new Words(_kit, Line.Of("fortune/more", ("many", Amount.Of(rest.Length - MostBelow))), TextSize.Title, Weight.Heavy) { Ink = Colours.Faint }, new(Edge + MostBelow * RestStep, RestTop, 130, FindCard.Small.Y));
    }

    private HBoxContainer SourceOf(FindView find)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddChild(new Icon(_kit, FindCard.SignOf(find.From), null));
        row.AddChild(new Words(_kit, find.From.Says, TextSize.Plain, Weight.Bold) { GivesWay = true, CustomMinimumSize = new(Math.Min(FindCard.Small.X - 28, Words.WidthOf(_kit.Book.Say(find.From.Says), TextSize.Plain, Weight.Bold)), 0) });
        return row;
    }

    private void Lay(FindView find, bool isLarge, Vector2 corner) => _finds.AddChild(new FindCard(_kit, find, isLarge, () => _opens([find.Id])) { Position = corner });

    private void LayDeeds(FortuneView view)
    {
        Seq<Id<Find>> next = view.Finds.Take(view.AtOnce).Select(find => find.Id).ToSeq();
        if (view.Waiting > 0)
        {
            WordButton stays = new(_kit, Line.Of("fortune/waiting-list"), _whoStays, icon: "menus-and-layers/waiting-list") { Tip = new(Line.Of("fortune/waiting", ("many", Amount.Of(view.AwaitAnswer)))) };
            Put(stays, new(DeedLeft + (DeedWide - 300) / 2, 786, 300, 62));
            if (view.AwaitAnswer > 0) Put(new WaitingCount(view.AwaitAnswer), new(DeedLeft + (DeedWide + 300) / 2 - 20, 772, 40, 40));
        }
        if (next.Count > 0) Put(new OpenButton(_kit, next.Count == 1 ? Line.Of("fortune/open-one") : Line.Of("fortune/open", ("many", Amount.Of(next.Count))), () => _opens(next)), new(DeedLeft, 888, DeedWide, OpenButton.HighAt(DeedWide)));
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float side = Size.Y - TopBar.High;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_left.Position, _left.Size) = (new(0, TopBar.High), new(Strip, side));
        (_right.Position, _right.Size) = (new(Size.X - Strip, TopBar.High), new(Strip, side));
        _sheet.Position = new(MathF.Round((Size.X - Wide) / 2), 0);
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        _sheet.AddChild(part);
    }

    private void Put(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        _finds.AddChild(part);
    }

    /// <summary>How many wait, on the corner of a button.</summary>
    private sealed partial class WaitingCount : Control
    {
        public WaitingCount(int many)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            AddChild(new Words($"{many}", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, Ink = Colours.Card, Size = new(40, 40) });
        }

        public override void _Draw() => Framed.Count(this, Size / 2, Size.X / 2, Colours.Good, Colours.Card);
    }
}
