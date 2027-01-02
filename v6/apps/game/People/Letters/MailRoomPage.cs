using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People.Letters;

/// <summary>
/// The Mail Room (docs/design/mail-room.md): everybody who retired is a letter, two beside each other, and the one picked lies open at the right. From there they are called
/// back, and contact is cut.
/// </summary>
internal sealed partial class MailRoomPage : PageInParts
{
    /// <summary>Whoever left last comes first.</summary>
    public static readonly PeopleListState AtFirst = new(new([], new(SortKind.Newest)));
    private const float Edge = 24, HeadHigh = 78;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Playing _playing;
    private readonly PaperTools _tools;
    private readonly SignButton _back;
    private readonly Words _title, _comes;
    private readonly Func<PeopleList> _makesList;
    private readonly Func<OpenedLetter> _makesLetter;
    private readonly Action<Goes> _goes;
    private TopBar _bar = null!;
    private PeopleList _list = null!;
    private OpenedLetter _letter = null!;
    private MailRoomView? _view;
    private (Id<Unit> Of, LetterText? Text)? _read;
    private (Id<Unit> Of, Task<LetterText?> Text)? _coming;

    /// <param name="opens">The whole sheet of somebody, at what they lived through.</param>
    public MailRoomPage(KitTools kit, OpenThings open, Playing playing, PaperTools tools, PeopleListState left, Action<PeopleListState> leaves, Action<Id<Unit>> opens, Action<Goes> goes, Action closes)
    {
        (_kit, _open, _playing, _tools, _goes) = (kit, open, playing, tools, goes);
        _back = new(kit, "arrow", Line.Of("kit/back"), closes);
        _title = new("", TextSize.Title, Weight.Heavy) { IsSign = true, GivesWay = true };
        _comes = new("", TextSize.Strong, Weight.Bold) { Ink = Colours.High, GivesWay = true, Align = HorizontalAlignment.Right };
        _makesLetter = () => new(kit, new(letter => _playing.Does(letter.Rehires), Cut, letter => opens(letter.Who.Unit)));
        _makesList = () => new(kit, Picking.OfRetired, left, state =>
        {
            leaves(state);
            ShowPicked();
        }, card: picks => new LetterCard(kit, LetterOf, picks))
        {
            ComesRowByRow = true,
        };
    }

    internal PeopleList List => _list;
    internal MailRoomView? View => _view;

    protected override IEnumerable<Action> Parts(Func<FortPageView> fort)
    {
        if (_playing.Game() is { } game)
            foreach (Action ahead in game.MailRoomAhead()) yield return ahead;
        yield return () => _bar = new(_kit, _goes);
        yield return () => _bar.Show(fort().Bar);
        yield return () => _letter = _makesLetter();
        Resized += Lay;
        yield return () => _list = _makesList();
        yield return () => Put(_list);
        yield return () => ShowList();
        foreach (Action card in _list.RowByRow(inAFrame: 1)) yield return card;
        yield return () => Put(_letter);
        yield return ShowPicked;
        yield return Draws;
        foreach (Control part in new Control[] { _title, _comes, _back, _bar }) yield return () => Put(part);
        yield return Draws;
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    protected override void Fill(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (ShowList()) ShowPicked();
    }

    private void Put(Control part)
    {
        AddChild(part);
        Lay();
    }

    /// <returns>Whether anything has changed.</returns>
    private bool ShowList()
    {
        if (_playing.Game()?.MailRoomView() is not { } view || view == _view) return false;
        bool isSame = _view is not null && _view.Letters.Select(letter => letter.Who).SequenceEqual(view.Letters.Select(letter => letter.Who));
        _view = view;
        _title.Text = _kit.Book.Say(Line.Of("mail-room/title", ("building", view.Name), ("many", Amount.Of(view.Letters.Count)), ("most", Amount.Of(view.Most))));
        _comes.Text = view.Comes is { } comes ? _kit.Book.Say(Line.Of("mail-room/who-comes", ("who", comes.Who.Name))) : "";
        _list.Show(view.Letters.Select(letter => letter.Who).ToSeq());
        // Only what stands beside the person is another: who is on the way.
        if (isSame) _list.Again();
        return true;
    }

    public override void _Process(double delta)
    {
        base._Process(delta);
        if (_coming is not { Text.IsCompleted: true } come) return;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        (_read, _coming) = ((come.Of, come.Text.GetAwaiter().GetResult()), null);
        ShowPicked();
    }

    private LetterView? LetterOf(Id<Unit> unit) => _view?.Letters.FirstOrDefault(letter => letter.Who.Unit == unit);

    private void ShowPicked()
    {
        LetterView? letter = _list.Picked is { } picked ? LetterOf(picked.Unit) : null;
        _letter.Visible = letter is not null;
        if (letter is null || _view is not { } view || _tools.Game() is not { } game) return;
        Id<Unit> who = letter.Who.Unit;
        bool isRead = _read?.Of == who;
        _letter.Show(letter, isRead ? _read!.Value.Text : null, view.Mood);
        // It lies on the disk.
        if (!isRead && _coming?.Of != who) _coming = (who, Task.Run(_tools.Letters.LetterFor(game, who)));
    }

    private void Cut(LetterView letter) => Dialog.Ask(_kit, _open, new(Line.Of("mail-room/cut-title", ("who", new Somebody(letter.Who.Unit))), Line.Of("mail-room/cut-says"), Line.Of("mail-room/cut"))
    {
        Mood = Mood.Loss,
        About = About.PersonOrName,
        Picture = new PictureBox(_kit, $"people/{letter.Who.Look}/face-1", fills: true),
    }, () => { if (letter.Cuts is { } cuts) _playing.Does(cuts); });

    private void Lay()
    {
        if (Size.X <= 0 || _bar is null || _letter is null || _list is null) return;
        float back = _back.CustomMinimumSize.X, top = TopBar.High, list = Size.X - OpenedLetter.Wide, title = Edge + back + 8;
        Lie(_bar, new(0, 0, Size.X, top));
        Lie(_back, new(Edge - 8, top + (HeadHigh - back) / 2, back, back));
        Lie(_title, new(title, top, (list - title) * .62f, HeadHigh));
        Lie(_comes, new(title + (list - title) * .62f, top, (list - title) * .38f - Edge, HeadHigh));
        Lie(_list, new(Edge, top + HeadHigh, list - 2 * Edge, Size.Y - top - HeadHigh));
        Lie(_letter, new(list, top, OpenedLetter.Wide, Size.Y - top));
    }

    private static void Lie(Control part, Rect2 place) => (part.Position, part.Size) = (place.Position, place.Size);
}
