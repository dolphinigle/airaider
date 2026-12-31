using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>The paper bar over every page (concept-art.md, "The top bar, on every screen"). It shows only what the company has.</summary>
public sealed partial class TopBar(KitTools kit, Action<Goes> goes) : Screen<TopBarView>
{
    public const float High = 48;
    private const float LeftEdge = 14, RightEdge = 12, WidestGap = 42, NarrowestGap = 9;
    private readonly List<List<BarThing>> _groups = [];
    private readonly List<float> _lines = [];

    public override void _Ready()
    {
        CustomMinimumSize = new(0, High);
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        Resized += Place;
    }

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of("bar"), new(0, 0, Size.X, High + 6), false);
        foreach (float line in _lines) DrawRect(new(line, 9, 2, High - 20), Colours.Faint with { A = .55f });
    }

    protected override void Lay(TopBarView? before)
    {
        foreach (BarThing old in _groups.SelectMany(group => group)) old.QueueFree();
        _groups.Clear();
        TopBarView bar = View;
        Group(Week(bar), bar.RaidIn is { } raid ? Thing("fort-page/bar/raid", Goes.Raid, new PrintedBox("swords", 34), new Words(kit, Line.Of("fort-page/bar/weeks", ("weeks", Amount.Of(raid))), TextSize.Plain, Weight.Heavy) { Ink = Colours.Bad }) : null);
        Group(bar.Tier is { } tier ? Thing("fort-page/bar/tier", Goes.Prestige, new TierShield(tier)) : null, Thing("fort-page/bar/gold", Goes.WeekReport, new PrintedBox("coin", 37), BarThing.Number(bar.Gold)),
            Thing("fort-page/bar/prestige", Goes.Prestige, new PrintedBox("gem", 34), new PrestigePart(kit, bar.Prestige)));
        Group(Thing("fort-page/bar/manpower", Goes.Jobs, new PrintedBox("pair", 40), BarThing.Number($"{Numbers.Exact(bar.Working)}/{Numbers.Rounded(bar.Manpower)}")),
            bar.Morale is { } morale ? Thing("fort-page/bar/morale", Goes.Morale, new PrintedBox("sun", 42), Both(morale)) : null);
        Group(bar.Terror is { } terror ? Thing("fort-page/bar/terror", Goes.Terror, new PrintedBox("chain", 36), Both(terror)) : null,
            bar.Pens is { } pens ? Thing("fort-page/bar/captives", Goes.Captives, new PrintedBox("cage", 37), BarThing.Number($"{pens.Captives}/{pens.Places}")) : null, bar.Hold is { } hold ? Against(hold) : null);
        Group(bar.Injured > 0 ? Thing("fort-page/bar/injured", Goes.Injured, new PrintedBox("plaster", 33), BarThing.Number(Amount.Of(bar.Injured))) : null,
            bar.Leaving > 0 ? Thing("fort-page/bar/leaving", Goes.Leaving, new PrintedBox("sad", 33), BarThing.Number(Amount.Of(bar.Leaving))) : null);
        Group(Thing("fort-page/bar/menu", Goes.Menu, new PrintedBox("wheel", 33)));
        Place();
    }

    private BarThing Week(TopBarView bar) => Thing("fort-page/bar/calendar", Goes.Calendar,
        bar.Season.Name == "autumn" ? new PrintedBox("leaf", 40) : new Icon(kit, $"time/{bar.Season}", null) { CustomMinimumSize = new(40, 40) },
        new Words(kit, Line.Of("fort-page/bar/week", ("week", Amount.Of(bar.Week))), TextSize.Strong, Weight.Heavy));

    /// <summary>The number, and how it changes this week.</summary>
    private static Control Both(SpiritsView spirits)
    {
        HBoxContainer both = new() { MouseFilter = MouseFilterEnum.Ignore };
        both.AddThemeConstantOverride("separation", 5);
        both.AddChild(BarThing.Number(spirits.Now));
        if (BarThing.Change(spirits.Change) is { } change) both.AddChild(change);
        return both;
    }

    private BarThing Against(HoldView thralls)
    {
        bool holds = thralls.Holds;
        Words defiance = BarThing.Number(thralls.Defiance);
        if (!holds) defiance.Ink = Colours.Bad;
        return Thing(holds ? "fort-page/bar/held" : "fort-page/bar/not-held", Goes.Terror, new Icon(kit, "company-numbers/control", null), BarThing.Number(thralls.Control),
            new Words(holds ? ">" : "<", TextSize.Plain, Weight.Heavy) { Ink = holds ? Colours.Ink : Colours.Bad }, defiance, new Icon(kit, "company-numbers/defiance", null));
    }

    private BarThing Thing(string name, Goes to, params Control?[] parts) => new(kit, Line.Of(name), () => goes(to), [.. parts.OfType<Control>()]);

    private void Group(params BarThing?[] things)
    {
        List<BarThing> group = [.. things.OfType<BarThing>()];
        if (group.Count == 0) return;
        _groups.Add(group);
        foreach (BarThing thing in group) AddChild(thing);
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
