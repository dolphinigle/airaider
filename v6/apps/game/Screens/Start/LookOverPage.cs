using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fortune;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Map;
using Misfits.Game.People;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Everything that was chosen, on one page, and Begin (picture screens/start-7-begin).</summary>
internal sealed partial class LookOverPage : StartPage
{
    private static readonly Rect2 Portrait = new(110, 236, 440, 586), Called = new(110, 838, 440, 138), Window = new(1010, 250, 816, 459);
    private static readonly FlagPlace Hangs = new(new(650, 262), 250, IsHanging: true, Depth: 0);
    /// <summary>So much of the map's width is seen round the fort.</summary>
    private const float Seen = 620;
    private readonly Dictionary<Key<GameDifficulty>, DifficultyPlate> _difficulties = [];
    private readonly OpenButton _begin;

    public LookOverPage(StartTools tools) : base(tools.Kit, "begin")
    {
        // All but the difficulty stays as it is for as long as the page is open.
        NewCompanyView view = tools.Founder.Reading.NewCompanyView();
        PersonView who = view.You.Page.Who;
        Put(Middle(Kit.Book.Say(Line.Of("start/ready")), TextSize.Title), new(672, 116, 576, 62));

        PortraitFrame you = Put(new PortraitFrame(Kit), Portrait);
        you.Show(who);
        Put(Stretched("ribbon-cream"), new(150, 190, 360, 56));
        Put(Middle(Kit.Book.Say(Line.Of("start/your-avatar")), TextSize.Strong), new(180, 190, 300, 54));
        Put(new Paper(), Called);
        Rect2 inside = Called.Grow(-18);
        Put(Middle(Kit.Book.Say(Line.Of("start/titled", ("title", view.You.Title), ("name", new Word(who.Name)))), TextSize.Heading), new(inside.Position, new(inside.Size.X, 50)));
        Put(new StarRow(who.Star) { IsCentred = true }, new(inside.Position.X, inside.End.Y - 42, inside.Size.X, 42));

        Put(new Ornament(Kit, "rod"), new(630, 240, 290, 30));
        Put(new FlagCloth(Kit.Pictures, view.Flag, Hangs));
        OnParchment(view.Company, new(590, 690, 370, 86));

        Control window = Put(new Control { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore }, Window);
        window.AddChild(MapRound(view.Home.Point, tools.Founder.Reading.CountriesOnMap()));
        Put(new Ornament(Kit, "map-frame"), Window.Grow(16));
        OnParchment(Kit.Book.Say(view.Home.Land), new(1208, 718, 420, 84));

        foreach ((int at, DifficultyCard card) in view.Difficulties.Index())
            _difficulties[card.Key] = Put(new DifficultyPlate(Kit, card, () => tools.Does(new PickDifficulty(card.Key))), new(590 + at * 240, 832, 232, 134));
        const float Button = 480;
        _begin = Put(new OpenButton(Kit, Line.Of("start/begin"), tools.Next), new(1330, 850, Button, OpenButton.HighAt(Button)));
    }

    protected override void Lay(NewCompanyView view)
    {
        foreach (DifficultyCard card in view.Difficulties) _difficulties[card.Key].IsOn = card.IsPicked;
        _begin.WhyNot = view.WhyNot is { } why ? [why] : [];
    }

    private static Words Middle(string says, TextSize letters) => new(says, letters, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };
    private static PrintedBox Stretched(string piece) => new(piece, 0) { CustomMinimumSize = Vector2.Zero, StretchMode = TextureRect.StretchModeEnum.Scale };

    private void OnParchment(string says, Rect2 at)
    {
        Put(Stretched("parchment"), at);
        Put(Middle(says, TextSize.Strong), new(at.Position.X + 44, at.Position.Y + 8, at.Size.X - 88, at.Size.Y - 16));
    }

    /// <summary>The map round the fort, as far as the map goes.</summary>
    private CountryMap MapRound(MapPoint home, Seq<CountryOnMap> countries)
    {
        float scale = Window.Size.X / Seen;
        CountryMap map = new(Kit, countries, MapPaths.GridWide * scale);
        Vector2 at = new Vector2(home.X, home.Y) * scale;
        map.Position = (Window.Size / 2 - at).Clamp(Window.Size - map.Size, Vector2.Zero);
        map.AddChild(new HomeMark { Position = at });
        return map;
    }

    private sealed partial class HomeMark : Node2D
    {
        public override void _Draw() => MapMarks.Home(this, Vector2.Zero);
    }

    private sealed partial class DifficultyPlate : Pressable
    {
        private readonly Words _name, _does;

        public DifficultyPlate(KitTools kit, DifficultyCard card, Action does) : base(kit, does)
        {
            AddChild(_name = new(kit, card.Name, TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
            AddChild(_does = DifficultyWords.Of(kit, card, TextSize.Small));
        }

        public bool IsOn { get; set { field = value; QueueRedraw(); } }

        protected override string PressSound => "toggle";

        public override void _Ready()
        {
            const float Edge = 12, NameHigh = 38;
            (_name.Position, _name.Size) = (new(Edge, 6), new(Size.X - 2 * Edge, NameHigh));
            (_does.Position, _does.Size) = (new(Edge, 6 + NameHigh), new(Size.X - 2 * Edge, Size.Y - NameHigh - 14));
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            Framed.Plate(this, box, IsOn ? Colours.PickedCard : State is PressState.Under or PressState.Pressed ? Colours.Card : Colours.Card.Darkened(.08f), IsOn ? Colours.Picked : Colours.Ink);
            DrawFocus(box.Grow(-4));
        }
    }
}
