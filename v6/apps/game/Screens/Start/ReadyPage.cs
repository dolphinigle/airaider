using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Map;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Everything that was chosen, and the one thing left: how hard it will be (D-1103 points 4590, 4619). Until a difficulty is picked there is the map where its words will be, and no way on.</summary>
internal sealed partial class ReadyPage : StartPage
{
    private readonly StartTools _tools;
    private readonly Dictionary<Key<GameDifficulty>, DifficultyCloth> _cloths = [];
    private readonly Control _map;
    private readonly PaintedSheet _says;
    private readonly PaintedButton _goesOn;
    private bool _isPicked;

    public ReadyPage(StartTools tools) : base(tools.Kit, "begin-scene")
    {
        _tools = tools;
        // All but the difficulty stays as it is for as long as the page is open.
        NewCompanyView view = tools.Founder.Reading.NewCompanyView();
        PersonView who = view.You.Page.Who;
        Put(Middle(Kit.Book.Say(Line.Of("start/ready")), TextSize.Key), At(560, 92, 552, 66));

        Put(new GiltPicture(Kit, $"people/{who.Look}/splash"), At(84, 226, 350, 470));
        Put(new PaintedPiece("company/crown-ribbon"), At(70, 176, 378, 78));
        Put(Middle(Kit.Book.Say(Line.Of("start/your-avatar")), TextSize.Heading), At(158, 190, 236, 42));
        Put(new PaintedPiece("company/name-sheet"), At(74, 668, 370, 122));
        Put(Middle(Kit.Book.Say(Line.Of("start/titled", ("title", view.You.Title), ("name", new Word(who.Name)))), TextSize.Title), At(122, 682, 274, 52));
        Put(new StarRow(who.Star) { IsCentred = true }, At(128, 736, 262, 30));

        Put(new PictureBox(Kit, "start/pole", fills: true), At(494, 178, 26, 418));
        LargeFlag flag = Put(new FlagTools(Kit, () => tools.Founder.Reading, tools.Does, tools.Next).Flag(346 * Unit));
        flag.Position = At(510, 242, 0, 0).Position - flag.Corner;
        flag.Show(view.Flag);
        Put(new PaintedPiece("company/name-sheet"), At(526, 498, 400, 112));
        Put(Middle(view.Company, TextSize.Heading), At(582, 512, 288, 80));

        _map = Put(MapOf(view.Home), At(960, 206, 660, 360));
        _says = Put(PaintedSheet.Plain(), At(950, 186, 660, 404));
        foreach ((int at, DifficultyCard card) in view.Difficulties.Index())
            _cloths[card.Key] = Put(new DifficultyCloth(Kit, card, () => Pick(card)), At(520 + at * 342, 590, 330, 334));
        _goesOn = PaintedButton.Main(Kit, Line.Of("start/continue"), tools.Next, TextSize.Title);
    }

    protected override void Lay(NewCompanyView view)
    {
        (_map.Visible, _says.Visible) = (!_isPicked, _isPicked);
        foreach (DifficultyCard card in view.Difficulties) _cloths[card.Key].IsOn = _isPicked && card.IsPicked;
        if (!_isPicked) return;
        DifficultyCard picked = view.Difficulties.First(card => card.IsPicked);
        if (_goesOn.GetParent() is { } was) was.RemoveChild(_goesOn);
        _says.Clear();
        float wide = _says.Room.X;
        _says.Put(Middle(Kit.Book.Say(picked.Name), TextSize.Key), PaintedPage.At(0, -4, wide, 56));
        _says.Put(new Words(Kit, Line.Of($"new-game/difficulties/{picked.Key}/recommended"), TextSize.Strong) { Align = HorizontalAlignment.Center, GivesWay = true }, PaintedPage.At(0, 54, wide, 34));
        foreach ((int at, (Line name, string number)) in new[] { (Line.Of("start/consumption"), Numbers.PartOf(picked.Uses)), (Line.Of("start/manpower"), DifficultyCloth.MoreOf(picked)) }.Index())
        {
            _says.Put(new Words(Kit, name, TextSize.Heading, Weight.Bold) { IsSign = true }, PaintedPage.At(90, 104 + at * 44, 300, 42));
            _says.Put(new Words(number, TextSize.Heading, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Right }, PaintedPage.At(380, 104 + at * 44, 138, 42));
        }
        _says.Put(new Words(Kit, Line.Of("start/easier-later"), TextSize.Plain) { Align = HorizontalAlignment.Center, GivesWay = true }, PaintedPage.At(0, 200, wide, 32));
        _says.Put(_goesOn, PaintedPage.At(134, 252, 340, 92));
        _goesOn.WhyNot = view.WhyNot is { } why ? [why] : [];
    }

    public override void _ExitTree()
    {
        if (_goesOn.GetParent() is null) _goesOn.Free();
    }

    /// <summary>The same as before may be picked again: now it was chosen.</summary>
    private void Pick(DifficultyCard card)
    {
        _isPicked = true;
        _tools.Does(new PickDifficulty(card.Key));
        Lay(_tools.Founder.Reading.NewCompanyView());
    }

    private static Words Middle(string says, TextSize letters) => new(says, letters, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };

    /// <summary>The map round the fort on its sheet, and what the place is called.</summary>
    private Control MapOf(SettlingView home)
    {
        // So much of the map's width is seen round the fort.
        const float Seen = 620;
        Control all = new() { MouseFilter = MouseFilterEnum.Ignore };
        Add(new PaintedPiece("company/map-sheet"), At(0, 0, 660, 360));
        Rect2 window = At(79, 40, 502, 277);
        // What lies in it fades out towards the sheet's edges.
        TextureRect fades = new() { Texture = SoftEdges.Of(window.Size), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, ClipChildren = ClipChildrenMode.Only, MouseFilter = MouseFilterEnum.Ignore };
        Add(fades, window);
        float scale = window.Size.X / Seen;
        CountryMap map = new(Kit, _tools.Founder.Reading.CountriesOnMap(), MapPaths.GridWide * scale) { HasNames = false };
        Vector2 at = new Vector2(home.Point.X, home.Point.Y) * scale;
        map.Position = (window.Size / 2 - at).Clamp(window.Size - map.Size, Vector2.Zero);
        map.AddChild(new HomeMark { Position = at });
        fades.AddChild(map);
        Add(new PaintedPiece("company/name-sheet"), At(150, 266, 360, 92));
        Add(Middle(Kit.Book.Say(home.Land), TextSize.Heading), At(190, 274, 280, 40));
        Add(Middle(Kit.Book.Say(Line.Of("start/part-of", ("country", new Phrase(home.Country)))), TextSize.Plain), At(190, 312, 280, 28));
        return all;

        void Add(Control what, Rect2 place)
        {
            (what.Position, what.Size) = (place.Position, place.Size);
            all.AddChild(what);
        }
    }

    private sealed partial class HomeMark : Node2D
    {
        public override void _Draw() => MapMarks.Home(this, Vector2.Zero);
    }
}

/// <summary>A banner that hangs there to be picked.</summary>
internal sealed partial class DifficultyCloth : Pressable
{
    private readonly Words[] _all;

    public DifficultyCloth(KitTools kit, DifficultyCard card, Action does) : base(kit, does)
    {
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        Words name = new(kit, card.Name, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center };
        Words whom = new(kit, Line.Of($"new-game/difficulties/{card.Key}/for"), TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center, Wraps = true };
        Words uses = Number(Line.Of("start/uses", ("share", new Word(Numbers.PartOf(card.Uses))))), more = Number(Line.Of("start/more-manpower", ("more", new Word(MoreOf(card)))));
        _all = [name, whom, uses, more];
        foreach ((Words words, Rect2 at) in _all.Zip([PaintedPage.At(40, 80, 250, 44), PaintedPage.At(54, 126, 222, 54), PaintedPage.At(44, 190, 242, 32), PaintedPage.At(44, 224, 242, 32)]))
        {
            (words.Position, words.Size) = (at.Position, at.Size);
            AddChild(words);
        }

        Words Number(Line says) => new(kit, says, TextSize.Plain, Weight.Bold) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true };
    }

    /// <summary>"+2".</summary>
    public static string MoreOf(DifficultyCard card) => $"+{Numbers.Rounded(card.Manpower)}";

    public bool IsOn
    {
        get;
        set
        {
            field = value;
            foreach (Words words in _all) words.Ink = value ? Colours.OnDark : Colours.Ink;
            QueueRedraw();
        }
    }

    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        string piece = IsOn ? "company/cloth-picked" : State is PressState.Under or PressState.Pressed ? "company/cloth-hover" : "company/cloth";
        DrawTextureRect(Printed.Of(piece), new(Vector2.Zero, Size), false);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>A white field whose edges fade out, to lay over what shall fade with it.</summary>
internal static class SoftEdges
{
    public static ImageTexture Of(Vector2 size)
    {
        const float Fades = .14f;
        const int Least = 4;
        (int wide, int high) = ((int)(size.X / Least), (int)(size.Y / Least));
        Image image = Image.CreateEmpty(wide, high, false, Image.Format.La8);
        for (int y = 0; y < high; y++)
            for (int x = 0; x < wide; x++) image.SetPixel(x, y, new(1, 1, 1, At(x, wide) * At(y, high)));
        return ImageTexture.CreateFromImage(image);

        static float At(int place, int of) => Math.Min(1, Math.Min(place, of - 1 - place) / (of * Fades));
    }
}
