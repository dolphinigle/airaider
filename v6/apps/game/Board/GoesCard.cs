using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>A place in the drawer's list: somebody's small card, for a captive the stars of what is asked and the weeks until they obey, and at the foot what they would earn.</summary>
internal sealed partial class GoesCard : Control
{
    private const float Side = 132, Strip = 32, StarsHigh = 20, Gap = 3, Stamp = 54;
    private readonly KitTools _kit;
    private readonly Action<CanGoView> _picks;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Pass, Size = new(Side, 1) };
    private (SortBy, CanGoView)? _shown;

    public GoesCard(KitTools kit, Action<CanGoView> picks)
    {
        (_kit, _picks, MouseFilter) = (kit, picks, MouseFilterEnum.Pass);
        AddChild(_inside);
        Resized += () => _inside.Position = new(MathF.Round((Size.X - Side) / 2), 0);
    }

    public static float HighOf(bool isCaptive) => Side + Gap + Strip + (isCaptive ? StarsHigh + Gap : 0);

    public void Show(SortBy sort, CanGoView of)
    {
        if (_shown == (sort, of)) return;
        _shown = (sort, of);
        foreach (Node old in _inside.GetChildren()) old.QueueFree();
        bool isOut = of.WhyNot is not null && !of.IsPromised;
        UnitCard card = new(_kit, sort, of.Who, () => _picks(of), Side) { WhyNot = isOut ? [of.WhyNot!] : [] };
        // Brown and dark, but still somebody to be recognised.
        _inside.Modulate = isOut ? new(.55f, .52f, .5f) : Colors.White;
        _inside.AddChild(card);
        float y = Side + Gap;
        if (of.Who.Captive is { } captive)
        {
            if (of.Who.Skills.FirstOrDefault(skill => skill.Skill.Name == sort.Of) is { } asked) _inside.AddChild(new StarRow(asked.Star) { IsCentred = true, Position = new(0, y), Size = new(Side, StarsHigh) });
            y += StarsHigh + Gap;
            if (!captive.IsTrained) Put("company-numbers/obedience", captive.Weeks is { } weeks ? $"{weeks}" : "…", Line.Of("people/until-obeys"), Side - 52, y);
        }
        Plate strip = new(Colours.Plate) { Position = new(0, y), Size = new(Side, Strip) };
        _inside.AddChild(strip);
        _inside.MoveChild(strip, 0);
        Put("company-numbers/gold", Numbers.Rounded(of.Gold), null, 8, y);
        if (of.IsPromised) _inside.AddChild(new DoneStamp { Position = new((Side - Stamp) / 2, 30), Size = new(Stamp, Stamp) });
        else if (of.IsInSquad) _inside.AddChild(new Icon(_kit, Signs.Is + "in-the-squad", null) { CustomMinimumSize = Vector2.Zero, Position = new((Side - Stamp) / 2, 26), Size = new(Stamp, Stamp) });
    }

    private void Put(string sign, string says, Line? name, float x, float y)
    {
        _inside.AddChild(new Icon(_kit, sign, name) { CustomMinimumSize = Vector2.Zero, Position = new(x, y + 3), Size = new(26, 26) });
        _inside.AddChild(new Words(says, TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(x + 31, y + 1), Size = new(name is null ? 56 : 24, 30) });
    }
}
