using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fortune.Stays;

/// <summary>
/// Where those who were uncovered get their answer (concept-art.md, "Who stays"): at the left the splash of whoever is picked, and their greeting; in the middle what they can do and what becomes
/// of them; at the right everybody who waits.
/// </summary>
internal sealed partial class WhoStaysPage : Control, IOpenPage
{
    private const float ListLeft = 1316, Edge = 18, DeedHigh = 68;

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly PeopleWords _words;
    private readonly Action _closes;
    private readonly TopBar _bar;
    private readonly OwnPaper _paper;
    private readonly NewcomerList _list;
    private readonly GreetingFigure _figure;
    private readonly Control _facts = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly SignButton _back;
    private WhoStaysView? _shown;
    private PersonPageView? _page;

    /// <param name="speaks">A voice and how it sounds. None: nobody is heard.</param>
    public WhoStaysPage(KitTools kit, Playing playing, PeopleWords words, Action<string, string>? speaks, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _words, _closes) = (kit, playing, words, closes);
        _figure = new(kit, words, speaks);
        _bar = new(kit, goes);
        _paper = new(kit, OwnPlan.Newcomer, kit.Asks);
        _list = new(kit, _ => ShowPicked(isPressed: true), does => playing.Does(does));
        _back = WayBack.Of(kit, closes);
    }

    internal NewcomerList List => _list;

    public override void _Ready()
    {
        foreach (Node part in new Node[] { _paper, _figure, _facts, _list, _back, _bar }) AddChild(part);
        Resized += Lay;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(ListLeft, TopBar.High, 2, Size.Y - TopBar.High), Colours.Low with { A = .6f });
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.WhoStaysView() is not { } view || view == _shown) return;
        bool isDone = view.All.Count == 0 && _shown is { All.Count: > 0 };
        _shown = view;
        _list.Show(view.All);
        // The last one is hired: there is nobody left to decide about.
        if (isDone) Callable.From(_closes).CallDeferred();
        ShowPicked(isPressed: false);
    }

    public bool StepBack() => false;

    /// <param name="isPressed">They were pressed in the list: then one hears them too.</param>
    private void ShowPicked(bool isPressed)
    {
        foreach (Node old in _facts.GetChildren()) old.QueueFree();
        _paper.Visible = _list.Picked is not null;
        if (_list.Picked is not { } picked || _playing.Game() is not { } game)
        {
            _page = null;
            _figure.Leave();
            return;
        }
        PersonPageView page = game.PersonPage(picked.Who.Unit);
        OwnPlan plan = OwnPlan.Newcomer;
        bool isOther = page.Who.Unit != _page?.Who.Unit;
        _page = page;
        _paper.Lit = picked.WorksFrom.Attribute;
        _paper.Show(page, game, _words);
        LayFacts(picked, page, _words.LifeOf(game, page.Who.Unit));
        if (isOther) _figure.Greet(game, page.Who, new(plan.Splash - plan.Figure / 2, Size.Y - 26), new(plan.Splash - 320, TopBar.High + 8, 312, Size.Y), isPressed);
    }

    private void LayFacts(NewcomerView of, PersonPageView page, string story)
    {
        float left = OwnPlan.Newcomer.Left, wide = OwnPlan.Newcomer.MiddleWide;
        float foot = Size.Y - DeedHigh - Edge, line = foot - 54, from = line - 46;
        // A captive doesn't fight for us, so their story stands where that would.
        float told = TopBar.High + (page.Attack is null ? 580 : 688);
        Put(new Words(story, page.Attack is null ? TextSize.Plain : TextSize.Small) { Wraps = true, Ink = Colours.Faint }, new(left, told, wide, from - told - 8));
        Put(new Icon(_kit, FindCard.SignOf(of.From), null), new(left, from, 38, 38));
        Put(new Words(_kit, Line.Of("fortune/from", ("source", of.From.Says)), TextSize.Plain, Weight.Bold) { GivesWay = true }, new(left + 48, from, wide - 48, 38));
        Put(new Icon(_kit, "time/weeks-left", null), new(left, line, 42, 42));
        Put(new Words(_kit, of.WeeksLeft == 1 ? Line.Of("people/one-week") : Line.Of("people/weeks", ("weeks", Amount.Of(of.WeeksLeft))), TextSize.Strong, Weight.Heavy) { Ink = of.WeeksLeft == 1 ? Colours.Bad : Colours.Ink }, new(left + 48, line, 220, 42));
        RoomLeft room = of.IsRecruit ? _shown!.Beds : _shown!.Pens;
        string taken = $"{room.Taken}/{room.All}";
        float letters = Words.WidthOf(taken, TextSize.Strong, Weight.Heavy) + 4;
        Put(new Icon(_kit, Signs.Numbers + (of.IsRecruit ? "beds" : "captives-held"), of.IsRecruit ? Line.Of("fortune/stays/beds") : Line.Of("fortune/stays/pens")), new(left + wide - letters - 52, line, 42, 42));
        Put(new Words(taken, TextSize.Strong, Weight.Heavy) { Ink = room.Taken >= room.All ? Colours.Bad : Colours.Ink }, new(left + wide - letters, line, letters, 42));

        const float Gap = 12;
        float main = page.Deeds.Count == 1 ? wide : wide * .58f;
        foreach (PersonDeed deed in page.Deeds)
        {
            bool isMain = deed.Kind != DeedKind.IsTurnedAway;
            Put(DeedButtons.Of(_kit, deed, of.Who, () => _playing.Does(deed.Does), ButtonSize.Large), isMain ? new(left + wide - main, foot, main, DeedHigh) : new(left, foot, wide - main - Gap, DeedHigh));
        }
    }

    private void Put(Control part, Rect2 place)
    {
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, place.Position, place.Size);
        _facts.AddChild(part);
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        float high = Size.Y - TopBar.High;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_paper.Position, _paper.Size) = (new(0, TopBar.High), new(ListLeft, high));
        (_list.Position, _list.Size) = (new(ListLeft + Edge, TopBar.High + 14), new(Size.X - ListLeft - 2 * Edge, high - 28));
        ShowPicked(isPressed: false);
    }
}
