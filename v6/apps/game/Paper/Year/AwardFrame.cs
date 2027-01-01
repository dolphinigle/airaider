using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>One of the people of the year in the carved frame of what they won (points 3482, 3549).</summary>
internal sealed partial class AwardFrame : Control
{
    private const float Person = 190, OfInside = .9f;

    /// <summary>What of a frame is empty, as shares of it.</summary>
    /// <param name="Shape">Its width for its height.</param>
    private sealed record Inside(float Shape, float Top, float Bottom, float Left, float Right);

    private readonly FigureView _drawn;
    private readonly Pose _pose;
    private readonly long _number;
    private readonly Inside _inside;
    private readonly PictureBox _frame;
    private readonly Figure _figure;

    public AwardFrame(KitTools kit, Key<Award> award, CastView who)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        _number = who.Unit.Number;
        _drawn = CastRow.DrawnAs(who);
        _pose = new Figures(kit.Tables).Of(_drawn);
        _inside = kit.Tables.Read<Dictionary<string, Inside>>("places/paper/frames")[award.Name];
        AddChild(_frame = new(kit, $"paper/screens/year/{award}"));
        AddChild(_figure = new(kit));
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        if (Size.Y <= 0) return;
        _frame.Size = Size;
        float high = Math.Min(Size.Y, Size.X / _inside.Shape), wide = high * _inside.Shape, left = (Size.X - wide) / 2, top = (Size.Y - high) / 2;
        Vector2 room = new(wide * (_inside.Right - _inside.Left), high * (_inside.Bottom - _inside.Top)), drawn = _pose.SizeAt(1);
        // A grown man nearly fills it; whoever is taller, or has somebody beside them at work, is drawn smaller.
        float centimetre = Math.Min(room.Y * OfInside / Person, Math.Min(room.Y / drawn.Y, room.X / drawn.X));
        // The middle of what is drawn, not their feet, stands in the middle.
        _figure.Show(_drawn, _number, centimetre, new(left + wide * (_inside.Left + _inside.Right) / 2 + (_pose.Feet.X - .5f) * drawn.X * centimetre, top + high * _inside.Bottom));
    }
}

/// <summary>It with its name below, as it stands on the front.</summary>
internal sealed partial class AwardOnFront : Control
{
    private const float NameHigh = 28;
    private readonly AwardFrame _frame;
    private readonly Words _name;

    public AwardOnFront(KitTools kit, AwardView award)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_frame = new(kit, award.Award, award.Who));
        AddChild(_name = new(kit, award.Name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        _frame.Size = new(Size.X, Size.Y - NameHigh);
        (_name.Position, _name.Size) = (new(0, Size.Y - NameHigh), new(Size.X, NameHigh));
    }
}
