using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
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
    private const float ListLeft = 1316, Edge = 18, DeedHigh = 68, Tall = 232, Centimetres = 175, Talks = 224;

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly PeopleWords _words;
    private readonly Action<string, string>? _speaks;
    private readonly Action _closes;
    private readonly TopBar _bar;
    private readonly OwnPaper _paper;
    private readonly NewcomerList _list;
    private readonly Node2D _figure = new();
    private readonly Control _facts = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly SignButton _back;
    private WhoStaysView? _shown;
    private PersonPageView? _page;
    private Actor? _actor;
    private SpeechBubble? _bubble;
    private double _spoken;

    /// <param name="speaks">A voice and how it sounds. None: nobody is heard.</param>
    public WhoStaysPage(KitTools kit, Playing playing, PeopleWords words, Action<string, string>? speaks, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _words, _speaks, _closes) = (kit, playing, words, speaks, closes);
        _bar = new(kit, goes);
        _paper = new(kit, kit.Asks) { IsNewcomer = true };
        _list = new(kit, _ => ShowPicked(isPressed: true), does => playing.Does(does));
        _back = new(kit, "arrow", Line.Of("kit/back"), closes, 56);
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

    public override void _Process(double delta)
    {
        _actor?.Pass((float)delta);
        if (_bubble is null) return;
        _spoken += delta;
        _bubble.Live(Math.Min(_spoken, Writes(_bubble)));
        if (_actor is not null && _spoken > Writes(_bubble)) _actor.IsSpeaking = false;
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
            _figure.Visible = false;
            return;
        }
        PersonPageView page = game.PersonPage(picked.Who.Unit);
        bool isOther = page.Who.Unit != _page?.Who.Unit;
        _page = page;
        _paper.Lit = picked.WorksFrom.Attribute;
        _paper.Show(page, null, page.Attack is null ? null : _words.AttackNameOf(game, page.Who.Unit));
        LayFacts(picked, page, _words.StoryOf(game, page.Who.Unit)?.Says ?? "");
        if (isOther) Greets(game, page.Who, isPressed);
    }

    /// <summary>Their figure at the foot of the splash, and what they say. The words lie on the disk, so they come a moment later.</summary>
    private async void Greets(Reading game, PersonView who, bool isHeard)
    {
        foreach (Node old in _figure.GetChildren()) old.QueueFree();
        (_bubble, _spoken, _figure.Visible) = (null, 0, true);
        _figure.AddChild(_actor = new(_kit, $"people/{new Figures(_kit.Tables).DrawnAs(who.Look.Name)}", who.Unit.Number, Tall / Centimetres, looksLeft: true, sharpness: 1) { Position = new(OwnPaper.SplashWide - OwnPaper.FigureWide / 2, Size.Y - 26) });
        Func<Greeting?> says = Greeting.Of(game, _words, who);
        Greeting? greeting = await Task.Run(says);
        if (greeting is null || !IsInstanceValid(this) || _page?.Who.Unit != who.Unit || _actor is not { } actor) return;
        _bubble = new(greeting.Says, widest: Talks);
        _bubble.Stand(actor.Above - new Vector2(0, 6), new(OwnPaper.SplashWide - 320, TopBar.High + 8, 312, Size.Y));
        _bubble.Live(0);
        _figure.AddChild(_bubble);
        actor.Take("talk");
        actor.IsSpeaking = true;
        if (isHeard && greeting is { Voice: { } voice, Clip: { } clip }) _speaks?.Invoke(voice, clip);
    }

    private void LayFacts(NewcomerView of, PersonPageView page, string story)
    {
        const float Left = OwnPaper.Left, Wide = OwnPaper.MiddleWide;
        float foot = Size.Y - DeedHigh - Edge, line = foot - 54, from = line - 46;
        // A captive doesn't fight for us, so their story stands where that would.
        float told = TopBar.High + (page.Attack is null ? 580 : 688);
        Put(new Words(story, page.Attack is null ? TextSize.Plain : TextSize.Small) { Wraps = true, Ink = Colours.Faint }, new(Left, told, Wide, from - told - 8));
        Put(new Icon(_kit, FindCard.SignOf(of.From), null), new(Left, from, 38, 38));
        Put(new Words(_kit, Line.Of("fortune/from", ("source", of.From.Says)), TextSize.Plain, Weight.Bold) { GivesWay = true }, new(Left + 48, from, Wide - 48, 38));
        Put(new Icon(_kit, "time/weeks-left", null), new(Left, line, 42, 42));
        Put(new Words(_kit, of.WeeksLeft == 1 ? Line.Of("people/one-week") : Line.Of("people/weeks", ("weeks", Amount.Of(of.WeeksLeft))), TextSize.Strong, Weight.Heavy) { Ink = of.WeeksLeft == 1 ? Colours.Bad : Colours.Ink }, new(Left + 48, line, 220, 42));
        RoomLeft room = of.IsRecruit ? _shown!.Beds : _shown!.Pens;
        string taken = $"{room.Taken}/{room.All}";
        float letters = Words.WidthOf(taken, TextSize.Strong, Weight.Heavy) + 4;
        Put(new Icon(_kit, Signs.Numbers + (of.IsRecruit ? "beds" : "captives-held"), of.IsRecruit ? Line.Of("fortune/stays/beds") : Line.Of("fortune/stays/pens")), new(Left + Wide - letters - 52, line, 42, 42));
        Put(new Words(taken, TextSize.Strong, Weight.Heavy) { Ink = room.Taken >= room.All ? Colours.Bad : Colours.Ink }, new(Left + Wide - letters, line, letters, 42));

        const float Gap = 12;
        float main = page.Deeds.Count == 1 ? Wide : Wide * .58f;
        foreach (PersonDeed deed in page.Deeds)
        {
            bool isMain = deed.Kind != DeedKind.IsTurnedAway;
            Put(DeedButtons.Of(_kit, deed, of.Who, () => _playing.Does(deed.Does), ButtonSize.Large), isMain ? new(Left + Wide - main, foot, main, DeedHigh) : new(Left, foot, Wide - main - Gap, DeedHigh));
        }
    }

    private void Put(Control part, Rect2 place)
    {
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, place.Position, place.Size);
        _facts.AddChild(part);
    }

    private static double Writes(SpeechBubble bubble) => SpeechBubble.Grows + SpeechBubble.WritesFor(bubble.Says);

    private void Lay()
    {
        if (Size.X <= 0) return;
        float high = Size.Y - TopBar.High;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_paper.Position, _paper.Size) = (new(0, TopBar.High), new(ListLeft, high));
        (_list.Position, _list.Size) = (new(ListLeft + Edge, TopBar.High + 14), new(Size.X - ListLeft - 2 * Edge, high - 28));
        (_back.Position, _back.Size) = (new(20, TopBar.High + 18), new(56, 56));
        ShowPicked(isPressed: false);
    }
}
