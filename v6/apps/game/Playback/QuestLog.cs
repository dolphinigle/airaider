using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>What has been seen so far, line by line, the newest at the bottom: who struck whom and how hard. It lies at the right over the scene and comes and goes with its button.</summary>
internal sealed partial class QuestLog : Control
{
    private const int Most = 15;
    private const float Wide = 560, LineHigh = 37, Edge = 20;
    private readonly KitTools _kit;
    private readonly QuestShow _show;
    private readonly ShowWords _words;
    private readonly List<(string Says, Color Ink)> _lines = [];
    private readonly Words[] _rows;

    public QuestLog(KitTools kit, QuestShow show, ShowWords words)
    {
        (_kit, _show, _words, Visible, MouseFilter) = (kit, show, words, false, MouseFilterEnum.Ignore);
        Size = new(Wide, Most * LineHigh + 2 * Edge);
        _rows = [.. Enumerable.Range(0, Most).Select(row => new Words("", TextSize.Plain, Weight.Bold) { GivesWay = true, Position = new(Edge, Edge + row * LineHigh), Size = new(Wide - 2 * Edge, LineHigh) })];
        foreach (Words row in _rows) AddChild(row);
    }

    public void Turn() => Visible = !Visible;

    /// <summary>A moment of a fight.</summary>
    public void Take(FightStop stop, Shown shown)
    {
        if (shown.Part != ShownPart.Lands) return;
        switch (shown.Blow)
        {
            case Acted { Struck.Count: > 0 } acted: Hits(acted.By, acted.Struck[shown.Number], acted.IsCritical); break;
            case BombThrown { Struck.Count: > 0 } bomb: Hits(bomb.By, bomb.Struck[shown.Number], isCritical: false); break;
            case Healed healed when healed.Hp > Amount.Zero: Add(Line.Of("playback/log/healed", ("who", Name(healed.Who)), ("hp", healed.Hp)), Colours.GoodOnDark); break;
            case Fell fell: Add(Line.Of("playback/log/fell", ("who", Name(fell.Who))), fell.Who.Side == Side.Squad ? Colours.BadOnDark : Colours.Gilt); break;
            case Rose rose: Add(Line.Of("playback/log/rose", ("who", Name(rose.Who))), Colours.BadOnDark); break;
            case StoodUp up: Add(Line.Of("playback/log/rose", ("who", Name(up.Who))), Colours.GoodOnDark); break;
        }

        void Hits(Who by, Struck struck, bool isCritical) =>
            Add(Line.Of(isCritical ? "playback/log/critical" : "playback/log/hit", ("who", Name(by)), ("whom", Name(struck.Who)), ("damage", struck.Damage)), by.Side == Side.Squad ? Colours.OnDark : new("#e8b0a0"));

        string Name(Who who) => who.Side == Side.Squad ? _show.Squad[who.Number].Name : _words.NameOf(stop.Foes[who.Number], _kit.Book) ?? _kit.Book.Say(_show.Foes);
    }

    public void Tried(string who, Line skill, bool isPassed) => Add(Line.Of(isPassed ? "playback/log/passed" : "playback/log/failed", ("who", who), ("skill", skill)), isPassed ? Colours.GoodOnDark : Colours.BadOnDark);

    public override void _Draw()
    {
        StyleBoxFlat plate = new() { BgColor = Colours.Shade, BorderColor = Colours.Gilt with { A = .6f }, AntiAliasing = true };
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(14);
        DrawStyleBox(plate, new(Vector2.Zero, Size));
    }

    private void Add(Line line, Color ink)
    {
        _lines.Add((_kit.Book.Say(line), ink));
        if (_lines.Count > Most) _lines.RemoveAt(0);
        foreach ((int row, (string says, Color colour)) in _lines.Index()) (_rows[row].Text, _rows[row].Ink) = (says, colour);
    }
}
