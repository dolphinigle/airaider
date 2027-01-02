using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>The paper bar over every page (concept-art.md, "The top bar, on every screen"). It shows only what the company has.</summary>
public sealed partial class TopBar(KitTools kit, Action<Goes> goes) : Screen<TopBarView>
{
    public const float High = Kit.Layers.Page.TopBar;
    private const float LeftEdge = 14, RightEdge = 12, WidestGap = 42, NarrowestGap = 9;
    private readonly List<List<BarThing>> _groups = [];
    private readonly List<float> _lines = [];
    private readonly Dictionary<Line, (object? Says, BarThing Made)> _things = [];

    public override void _Ready()
    {
        CustomMinimumSize = new(0, High);
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        Resized += Place;
        // It may have had its size and its view before it was part of a page.
        Place();
    }

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of("bar"), new(0, 0, Size.X, High + 6), false);
        foreach (float line in _lines) DrawRect(new(line, 9, 2, High - 20), Colours.Faint with { A = .55f });
    }

    protected override void Lay(TopBarView? before)
    {
        // A thing that says the same as before stays: after most commands that is all but one.
        Dictionary<Line, (object?, BarThing)> old = new(_things);
        _things.Clear();
        _groups.Clear();
        TopBarView bar = View;
        Group(Thing(Line.Of("fort-page/bar/calendar"), Goes.Calendar, (bar.Week, bar.Season), () => Week(bar)),
            Thing(bar.Next.Says, bar.Next.IsThreat ? Goes.Raid : Goes.Calendar, bar.Next, () => Next(bar.Next)));
        Group(Thing(Line.Of("fort-page/bar/tier"), Goes.Prestige, bar.Tier, () => [new TierShield(bar.Tier)]), Thing(Line.Of("fort-page/bar/gold"), Goes.WeekReport, bar.Gold, () => [new PrintedBox("coin", 37), BarThing.Number(bar.Gold)]),
            Thing(Line.Of("fort-page/bar/prestige"), Goes.Prestige, bar.Prestige, () => [new PrintedBox("gem", 34), new PrestigePart(kit, bar.Prestige)]));
        Group(Thing(Line.Of("fort-page/bar/manpower"), Goes.Jobs, (bar.People, bar.Manpower), () => [new PrintedBox("pair", 40), BarThing.Number($"{Numbers.Fine(bar.People)}/{Numbers.Rounded(bar.Manpower)}")]),
            Thing(Line.Of("manpower/explain"), Goes.AboutManpower, null, () => [new QuestionSign()]),
            bar.Morale is { } morale ? Thing(Line.Of("fort-page/bar/morale"), Goes.Morale, morale, () => [new PrintedBox("sun", 42), Both(morale)]) : null);
        Group(bar.Terror is { } terror ? Thing(Line.Of("fort-page/bar/terror"), Goes.Terror, terror, () => [new PrintedBox("chain", 36), Both(terror)]) : null,
            bar.Pens is { } pens ? Thing(Line.Of("fort-page/bar/captives"), Goes.Captives, pens, () => [new PrintedBox("cage", 37), BarThing.Number($"{pens.Captives}/{pens.Places}")]) : null,
            bar.Hold is { } hold ? Thing(hold.Holds ? Line.Of("fort-page/bar/held") : Line.Of("fort-page/bar/not-held"), Goes.Terror, hold, () => Against(hold)) : null);
        Group(bar.Injured > 0 ? Thing(Line.Of("fort-page/bar/injured"), Goes.Injured, bar.Injured, () => [new PrintedBox("plaster", 33), BarThing.Number(Amount.Of(bar.Injured))]) : null,
            bar.Leaving > 0 ? Thing(Line.Of("fort-page/bar/leaving"), Goes.Leaving, bar.Leaving, () => [new PrintedBox("sad", 33), BarThing.Number(Amount.Of(bar.Leaving))]) : null);
        Group(Thing(Line.Of("fort-page/bar/menu"), Goes.Menu, null, () => [new PrintedBox("wheel", 33)]));
        foreach ((_, BarThing gone) in old.Values) gone.QueueFree();
        Place();

        BarThing Thing(Line name, Goes to, object? says, Func<Control[]> parts)
        {
            bool stays = old.Remove(name, out (object? Said, BarThing Made) before);
            if (stays && Equals(before.Said, says)) return Keep(before.Made);
            if (stays) before.Made.QueueFree();
            return Keep(new(kit, name, () => goes(to), parts()));

            BarThing Keep(BarThing thing)
            {
                _things.Add(name, (says, thing));
                return thing;
            }
        }
    }

    private Control[] Week(TopBarView bar) =>
    [
        bar.Season.Name == "autumn" ? new PrintedBox("leaf", 40) : new Icon(kit, $"time/{bar.Season}", null) { CustomMinimumSize = new(40, 40) },
        new Words(kit, Line.Of("fort-page/bar/week", ("week", Amount.Of(bar.Week))), TextSize.Strong, Weight.Heavy),
    ];

    private Control[] Next(ComingView next) =>
    [
        next.IsThreat ? new PrintedBox("swords", 34) : new Icon(kit, PaperSigns.Of(next.What), null) { CustomMinimumSize = new(36, 36) },
        new Words(kit, Line.Of("fort-page/bar/weeks", ("weeks", Amount.Of(next.In))), TextSize.Plain, Weight.Heavy) { Ink = next.IsThreat ? Colours.Bad : Colours.Ink },
    ];

    /// <summary>The number, and how it changes this week.</summary>
    private static Control Both(SpiritsView spirits)
    {
        HBoxContainer both = new() { MouseFilter = MouseFilterEnum.Ignore };
        both.AddThemeConstantOverride("separation", 5);
        both.AddChild(BarThing.Number(spirits.Now));
        if (BarThing.Change(spirits.Change) is { } change) both.AddChild(change);
        return both;
    }

    private Control[] Against(HoldView thralls)
    {
        bool holds = thralls.Holds;
        Words defiance = BarThing.Number(thralls.Defiance);
        if (!holds) defiance.Ink = Colours.Bad;
        return [new Icon(kit, "company-numbers/control", null), BarThing.Number(thralls.Control),
            new Words(holds ? ">" : "<", TextSize.Plain, Weight.Heavy) { Ink = holds ? Colours.Ink : Colours.Bad }, defiance, new Icon(kit, "company-numbers/defiance", null)];
    }

    private void Group(params BarThing?[] things)
    {
        List<BarThing> group = [.. things.OfType<BarThing>()];
        if (group.Count == 0) return;
        _groups.Add(group);
        foreach (BarThing thing in group)
        {
            if (thing.GetParent() is null) AddChild(thing);
            // The keyboard goes from left to right.
            MoveChild(thing, -1);
        }
    }

    /// <summary>All gaps are one width, twice that where a line stands; few things stand together at the left, and the settings always at the right.</summary>
    private void Place()
    {
        if (_groups.Count == 0 || Size.X <= 0) return;
        List<List<BarThing>> left = _groups[..^1];
        float needs = _groups.SelectMany(group => group).Sum(thing => thing.GetCombinedMinimumSize().X);
        int gaps = left.Sum(group => group.Count - 1) + 2 * left.Count;
        float gap = Math.Clamp((Size.X - LeftEdge - RightEdge - needs) / gaps, NarrowestGap, WidestGap), x = LeftEdge;
        _lines.Clear();
        foreach (List<BarThing> group in left)
        {
            foreach (BarThing thing in group) x = Put(thing, x) + gap;
            _lines.Add(MathF.Round(x));
            x += gap;
        }
        BarThing last = _groups[^1][0];
        Put(last, Size.X - RightEdge - last.GetCombinedMinimumSize().X);
        QueueRedraw();
    }

    private static float Put(BarThing thing, float x)
    {
        float wide = thing.GetCombinedMinimumSize().X;
        (thing.Position, thing.Size) = (new(MathF.Round(x), 0), new(wide, High - 2));
        return x + wide;
    }
}
