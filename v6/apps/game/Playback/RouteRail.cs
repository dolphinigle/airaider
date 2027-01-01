using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>The whole way as a line of stops, gold as far as they have come, with the squad's faces over the one they are at (picture midquest-1).</summary>
internal sealed partial class RouteRail : Control
{
    private const float Long = 570, Coin = 44, Line = 46, Face = 32, FacesHigh = 36;
    private static readonly Color Ahead = new("#9a98a0"), Gold = new("#f0b73a"), Ember = new("#ffb53d");
    private readonly List<Icon> _icons = [];
    private readonly List<Ornament[]> _coins = [];
    private readonly Control _faces;
    private readonly string[] _far;
    private readonly float _each;
    private int _at = -1;

    public RouteRail(KitTools kit, QuestShow show)
    {
        int count = show.Route.Count;
        (Size, MouseFilter) = (new(Long + 120, Line + Coin), MouseFilterEnum.Ignore);
        _each = count > 1 ? (Long - Coin) / (count - 1) : 0;
        _far = [.. Enumerable.Range(1, count).Select(stop => kit.Book.Say(new Line("playback/far", [new("stop", Amount.Of(stop)), new("of", Amount.Of(count))])))];
        foreach ((int number, StopOnNotice stop) in show.Route.AsEnumerable().Index())
        {
            Icon icon = Icon.OfPicture(kit, SignOf(stop), null, new(MiddleOf(number) - Vector2.One * 15, Vector2.One * 30));
            _icons.Add(icon);
            Ornament[] coins = [.. new[] { "coin-gold", "round-lit", "coin-iron" }.Select(name => new Ornament(kit, name) { Position = MiddleOf(number) - Vector2.One * Coin / 2, Size = Vector2.One * Coin })];
            _coins.Add(coins);
            foreach (Ornament coin in coins) AddChild(coin);
            AddChild(icon);
        }
        AddChild(_faces = new Pill(kit, [.. show.Squad.Select(goer => goer.Look.Name)]));
    }

    /// <param name="stop">From 0. Behind the last one: all of it is done.</param>
    public void Goes(int stop)
    {
        _at = Math.Min(stop, _icons.Count - 1);
        foreach ((int number, Icon icon) in _icons.Index())
        {
            icon.IsGrey = number > _at;
            if (number == _at) icon.Material = Colours.Edged;
            for (int look = 0; look < 3; look++) _coins[number][look].Visible = look == (number < _at ? 0 : number == _at ? 1 : 2);
        }
        _faces.Position = MiddleOf(_at) - new Vector2(_faces.Size.X / 2, Coin / 2 + FacesHigh - 4);
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_at < 0) return;
        for (int number = 1; number < _icons.Count; number++)
        {
            Vector2 from = MiddleOf(number - 1) + new Vector2(Coin / 2, 0), to = MiddleOf(number) - new Vector2(Coin / 2, 0);
            DrawLine(from, to, Colours.Ink, 8);
            DrawLine(from, to, number <= _at ? Gold : Ahead, 4);
        }
        for (int number = 0; number < _icons.Count; number++)
        {
            Vector2 middle = MiddleOf(number);
            if (number == _at) for (int ring = 4; ring > 0; ring--) DrawCircle(middle, Coin / 2 + ring * 3, Ember with { A = .16f }, antialiased: true);
        }
        Font font = Type.Of(Weight.Heavy);
        Vector2 at = new(Long + 22, Line + 11);
        DrawStringOutline(font, at, _far[_at], fontSize: (int)TextSize.Heading, size: 8, modulate: Colours.Ink);
        DrawString(font, at, _far[_at], fontSize: (int)TextSize.Heading, modulate: Colours.OnDark);
    }

    private Vector2 MiddleOf(int stop) => new(Coin / 2 + stop * _each, Line);

    private static string SignOf(StopOnNotice stop) => stop switch
    {
        StopOnNotice.Fight { Leader: Rank.Boss } => "icons/quest-and-route/difficulty",
        StopOnNotice.Fight { Leader: Rank.Elite } => "icons/quest-and-route/elite",
        StopOnNotice.Fight => "icons/quest-and-route/fight",
        StopOnNotice.Check check => "icons/" + People.Signs.Of(check.Skill),
        _ => "chests/1-1-closed",
    };

    private sealed partial class Pill : Control
    {
        public Pill(KitTools kit, string[] looks)
        {
            (Size, MouseFilter) = (new(looks.Length * (Face + 2) + 6, FacesHigh), MouseFilterEnum.Ignore);
            AddChild(new Ornament(kit, "plate") { Position = new(-5, -3), Size = Size + new Vector2(10, 6) });
            foreach ((int place, string look) in looks.Index()) AddChild(new Clipped(kit, look, new(Face, Face), Face / 2) { Position = new(4 + (looks.Length - 1 - place) * (Face + 2), 2) });
        }
    }
}
