using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>Everybody's face in one row, whoever is shown in the middle of it as far as it goes.</summary>
internal sealed partial class FaceStrip(KitTools kit, Action<Id<Unit>> picks) : Control
{
    private const float Side = 74, Between = 6, Arrow = 52;
    private Seq<PersonView> _all = [];
    private Id<Unit> _who;

    public void Show(Seq<PersonView> all, Id<Unit> who)
    {
        if (_all == all && _who == who) return;
        (_all, _who) = (all, who);
        kit.Turns.Forget(this);
        foreach (Node old in GetChildren()) old.QueueFree();
        int fits = (int)((Size.X - 2 * Arrow + Between) / (Side + Between)), own = Math.Max(0, IndexOf(who)), first = Math.Clamp(own - fits / 2, 0, Math.Max(0, all.Count - fits)), seen = Math.Min(fits, all.Count);
        float left = (Size.X - seen * (Side + Between) + Between) / 2;
        for (int at = 0; at < seen; at++)
        {
            PersonView person = all[first + at];
            Vector2 where = new(left + at * (Side + Between), (Size.Y - Side) / 2);
            kit.Turns.Take(this, () => AddChild(new SmallFace(kit, person, person.Unit == _who, Side, () => picks(person.Unit)) { Position = where }));
        }
        if (all.Count < 2) return;
        AddChild(new SignButton(kit, "arrow", Line.Of("kit/before"), () => { if (Beside(-1) is { } before) picks(before); }, 42) { Position = new(6, (Size.Y - 42) / 2) });
        AddChild(new SignButton(kit, "arrow", Line.Of("kit/next"), () => { if (Beside(1) is { } next) picks(next); }, 42) { IsMirrored = true, Position = new(Size.X - 48, (Size.Y - 42) / 2) });
    }

    /// <summary>From the last it goes on with the first.</summary>
    public Id<Unit>? Beside(int by) => _all.Count < 2 ? null : _all[(Math.Max(0, IndexOf(_who)) + by + _all.Count) % _all.Count].Unit;

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark with { A = 1 });

    private int IndexOf(Id<Unit> who) => _all.Index().FirstOrDefault(one => one.Item.Unit == who, (-1, null!)).Index;
}

/// <summary>A face in the colour of its rarity. The one that is shown stands out light; the others are a little darker.</summary>
internal sealed partial class SmallFace : Pressable
{
    private readonly Color _rim;
    private readonly bool _isShown;

    public SmallFace(KitTools kit, PersonView person, bool isShown, float side, Action picks) : base(kit, picks)
    {
        (_rim, _isShown, CustomMinimumSize, Size) = (Colours.Rarity(person.Star.Whole), isShown, new(side, side), new(side, side));
        Tip = new(Line.Of("kit/name", ("name", person.Name)));
        PictureBox face = new(kit, $"people/{person.Look}/face-1", fills: true) { Position = new(4, 4), Size = new(side - 8, side - 8), ShowBehindParent = true };
        if (person.IsHurt) face.Material = Colours.Locked;
        AddChild(face);
        SelfModulate = face.Modulate = isShown ? Colors.White : new(.68f, .68f, .68f);
    }

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), Colors.Transparent, _isShown || State is PressState.Under or PressState.Pressed ? Colours.Card : _rim);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }
}
