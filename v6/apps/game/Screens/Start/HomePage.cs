using Godot;
using Misfits.Core;
using Misfits.Game.Asked;
using Misfits.Game.Fort.Page.Envoys;
using Misfits.Game.Fortune;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Map;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Where the fort will stand (picture screens/start-5-home): the map, and on the card the land that is picked, what it gives, and whose it is.</summary>
internal sealed partial class HomePage : StartPage
{
    /// <summary>A company begins in spring.</summary>
    private const string FirstSeason = "spring";
    private const float Left = 1452, Wide = 396, RowHigh = 62;
    private readonly HomeMap _map;
    private readonly LandWindow _window;
    private readonly Words _land, _kind, _country;
    private readonly Control _gives;
    private readonly Icon _seal;

    public HomePage(StartTools tools) : this(tools, new HomeMap(tools.Kit, tools.Founder.Reading.CountriesOnMap(), tools.Founder.Reading.HomeSpots(), place => tools.Does(new PickHome(place)))) { }

    private HomePage(StartTools tools, HomeMap map) : base(tools.Kit, "home", Under(tools.Kit, map))
    {
        _map = map;
        _window = Put(new LandWindow(Kit), new(Left, 232, Wide, Wide * 9 / 16));
        _land = Put(new Words("", TextSize.Heading, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, new(Left, 466, Wide, 48));
        _kind = Put(new Words("", TextSize.Plain) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Faint }, new(Left, 512, Wide, 32));
        _gives = Put(new Control { MouseFilter = MouseFilterEnum.Ignore }, new(Left, 560, Wide, 2 * RowHigh + 8));
        _seal = Put(new Icon(Kit, FactionArt.Seal(tools.Founder.Reading.NewCompanyView().Home.Faction), null), new(Left + 10, 716, 84, 84));
        _country = Put(new Words("", TextSize.Strong, Weight.Heavy) { Wraps = true, GivesWay = true }, new(Left + 108, 716, Wide - 112, 84));
        const float Button = 300;
        Put(new OpenButton(Kit, Line.Of("start/build-here"), tools.Next), new(Left + (Wide - Button) / 2, 836, Button, OpenButton.HighAt(Button)));
    }

    /// <summary>The map in its frame, on something dark.</summary>
    private static Control Under(KitTools kit, HomeMap map)
    {
        Control all = new() { Size = Whole, MouseFilter = MouseFilterEnum.Pass };
        all.AddChild(new ColorRect { Color = Colours.Shade with { A = 1 }, Size = Whole, MouseFilter = MouseFilterEnum.Ignore });
        all.AddChild(map);
        Rect2 frame = HomeMap.Sheet.Grow(14);
        all.AddChild(new Ornament(kit, "map-frame") { Position = frame.Position, Size = frame.Size, MouseFilter = MouseFilterEnum.Ignore });
        return all;
    }

    protected override void Lay(NewCompanyView view)
    {
        SettlingView home = view.Home;
        _map.Show(home);
        _window.Show(home.Kind.Name, FirstSeason);
        (_land.Text, _kind.Text, _country.Text) = (Kit.Book.Say(home.Land), Kit.Book.Say(home.KindName), Kit.Book.Say(Line.Of("start/part-of", ("country", new Phrase(home.Country)))));
        _seal.Key = "icons/" + FactionArt.Seal(home.Faction);
        foreach (Node old in _gives.GetChildren()) old.QueueFree();
        foreach ((int at, FactView fact) in home.Gives.Index()) _gives.AddChild(new FactRow(Kit, fact, new(Wide, RowHigh), opens: null) { Position = new(0, at * (RowHigh + 8)) });
        if (home.Gives.Count == 0) _gives.AddChild(new Words(Kit, Line.Of("start/plain-land")) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Faint, Size = new(Wide, RowHigh) });
    }
}
