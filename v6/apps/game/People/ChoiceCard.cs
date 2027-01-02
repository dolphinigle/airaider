using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>Somebody who could be chosen, and what the place says of them.</summary>
internal sealed record Choosable(PersonView Who)
{
    /// <summary>They can't be chosen. None: they can.</summary>
    public Line? WhyNot { get; init; }
    /// <summary>They are chosen already: pressed again, they aren't any more.</summary>
    public bool IsPromised { get; init; }
    public bool IsInSquad { get; init; }
    /// <summary>Their place in the squad. 0: none.</summary>
    public int Seat { get; init; }
    public CardSays? Says { get; init; }
    /// <summary>At the end of the strip under the card.</summary>
    public CardSays? Beside { get; init; }
}

/// <summary>A sign and what stands beside it, under a card.</summary>
/// <param name="Sign">None: only the words.</param>
/// <param name="Name">What it is, under the pointer.</param>
/// <param name="IsBad">In red.</param>
internal sealed record CardSays(string? Sign, string Text, Line? Name = null, bool IsBad = false);

/// <summary>What lies under every card of a list.</summary>
internal enum CardFoot { Nothing, Strip, StarsAndStrip }

/// <summary>A card of the unit selector, in a place of its own.</summary>
internal sealed partial class ChoiceCard : Control
{
    private const float Large = 1.35f, Strip = 32, StarsHigh = 20, Gap = 3, Stamp = 54, Number = 42;
    private static readonly float Side = UnitCard.Side * Large;
    private readonly KitTools _kit;
    private readonly CardFoot _foot;
    private readonly Action<Choosable> _picks;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Pass, Size = new(Side, Side) };
    private (SortBy, Choosable)? _shown;

    public ChoiceCard(KitTools kit, CardFoot foot, Action<Choosable> picks)
    {
        (_kit, _foot, _picks, MouseFilter) = (kit, foot, picks, MouseFilterEnum.Pass);
        AddChild(_inside);
        Resized += () => _inside.Position = new(MathF.Round((Size.X - Side) / 2), 0);
    }

    public PersonView? Who => _shown?.Item2.Who;

    public static float HighOf(CardFoot foot) => MathF.Ceiling(Side) + 4 + foot switch { CardFoot.Strip => Gap + Strip, CardFoot.StarsAndStrip => 2 * Gap + Strip + StarsHigh, _ => 0 };

    /// <param name="finds">What only then can be said of them.</param>
    public void Show(SortBy sort, Choosable of, Func<PersonView, CardSays?>? finds)
    {
        if (_shown == (sort, of)) return;
        _shown = (sort, of);
        _kit.Turns.Forget(this);
        foreach (Node old in _inside.GetChildren()) old.QueueFree();
        bool isOut = of.WhyNot is not null && !of.IsPromised;
        // Brown and dark, but still somebody to be recognised; whoever is in the squad already is pale.
        _inside.Modulate = isOut ? new(.55f, .52f, .5f) : Colors.White;
        Control scaled = new() { Scale = new(Large, Large), MouseFilter = MouseFilterEnum.Ignore, Modulate = Colors.White with { A = of.Seat > 0 ? .55f : 1 } };
        scaled.AddChild(new UnitCard(_kit, sort, of.Who, () => _picks(of)) { WhyNot = isOut ? [of.WhyNot!] : [] });
        _inside.AddChild(scaled);
        if (of.Seat > 0) _inside.AddChild(new SeatNumber(_kit, of.Seat, Number) { Position = new(Side - Number + 2, 2) });
        if (of.IsPromised) _inside.AddChild(new DoneStamp { Position = new((Side - Stamp) / 2, 30), Size = new(Stamp, Stamp) });
        else if (of.IsInSquad) _inside.AddChild(new Icon(_kit, Signs.Is + "in-the-squad", null) { CustomMinimumSize = Vector2.Zero, Position = new((Side - Stamp) / 2, 26), Size = new(Stamp, Stamp) });
        if (_foot == CardFoot.Nothing) return;
        float y = Side + Gap;
        if (_foot == CardFoot.StarsAndStrip)
        {
            if (of.Who.Skills.FirstOrDefault(skill => skill.Skill.Name == sort.Of) is { } asked) _inside.AddChild(new StarRow(asked.Star) { IsCentred = true, Position = new(0, y), Size = new(Side, StarsHigh) });
            y += StarsHigh + Gap;
        }
        _inside.AddChild(new NailedPlate(Colours.Plate) { Position = new(0, y), Size = new(Side, Strip) });
        if (of.Beside is { } beside) Put(beside, Side - 54, beside.Sign is null ? 50 : 22, y);
        if (of.Says is { } says) Put(says, 8, of.Beside is null ? Side - 46 : 46, y);
        else if (finds is not null) _kit.Turns.Take(this, () => { if (finds(of.Who) is { } found) Put(found, 4, of.Beside is null ? Side - 46 : 44, y); });
    }

    private void Put(CardSays says, float x, float wide, float y)
    {
        if (says.Sign is { } sign) _inside.AddChild(new Icon(_kit, sign, says.Name) { CustomMinimumSize = Vector2.Zero, Position = new(x, y + 3), Size = new(26, 26) });
        _inside.AddChild(new Words(says.Text, TextSize.Plain, Weight.Heavy) { Ink = says.IsBad ? Colours.Bad.Lightened(.4f) : Colours.OnDark, GivesWay = true, Position = new(says.Sign is null ? x : x + 29, y + 1), Size = new(wide, 30) });
    }
}
