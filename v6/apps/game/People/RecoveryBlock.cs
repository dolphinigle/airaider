using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// What it costs a captive to become one of us (point 4095): the weeks until they have recovered, what is lost of their work and of their Morale or Terror, and
/// beside each the traits that change it, in words. The one piece for every page that tells of it.
/// </summary>
internal sealed partial class RecoveryBlock : Control
{
    private const float BarFrom = 138, BarHigh = 28, PercentWide = 84, RowHigh = 47, ChipHigh = 30, Gap = 6;
    private readonly KitTools _kit;
    private readonly Printing _print = new();
    private readonly List<Icon> _icons = [];
    private RecoveryView? _of;
    private Gender _gender;

    public RecoveryBlock(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        AddChild(_print);
    }

    /// <returns>How high it came out at this width: with every trait it is more.</returns>
    public float Show(RecoveryView of, Gender gender, float wide)
    {
        if (of == _of && gender == _gender && wide == Size.X) return Size.Y;
        (_of, _gender) = (of, gender);
        foreach (Icon icon in _icons) icon.QueueFree();
        _icons.Clear();
        _print.Clear();
        float y = Weeks(of, wide);
        y = Lost(RecoveryPart.Work, "work", Line.Of("people/work"), of.WorkLost, y, wide);
        bool isMerc = of.As == Units.Standing.Merc;
        y = Lost(RecoveryPart.Spirits, isMerc ? "morale" : "terror", isMerc ? Line.Of("people/morale") : Line.Of("people/terror"), of.SpiritsLost, y, wide);
        Size = new(wide, y);
        return y;
    }

    /// <summary>"1 week", "2 weeks".</summary>
    public static Line WeeksOf(int weeks) => weeks == 1 ? Line.Of("people/one-week") : Line.Of("people/weeks", ("weeks", Amount.Of(weeks)));

    private float Weeks(RecoveryView of, float wide)
    {
        const float High = 46;
        Put("icons/time/weeks-left", new(0, 2, 40, 40));
        float weeks = _print.Text(Say(WeeksOf(of.Weeks)), new(46, 0, 170, High), 31, Colours.Ink);
        float to = _print.Text(Say(Line.Of("people/to-recover")), new(46 + weeks + 8, 4, 130, High - 4), 22, Colours.Ink, Weight.Plain);
        return Chips(RecoveryPart.Weeks, new(46 + weeks + to + 20, 8), new(46, High), wide, High);
    }

    private float Lost(RecoveryPart part, string sign, Line name, Share lost, float y, float wide)
    {
        Put("icons/" + Signs.Numbers + sign, new(0, y + 5, 36, 36));
        _print.Text(Say(name), new(46, y, BarFrom - 50, RowHigh), 22, Colours.Ink, Weight.Plain);
        Rect2 bar = new(BarFrom, y + (RowHigh - BarHigh) / 2, wide - BarFrom - PercentWide, BarHigh);
        _print.Ruler(bar, Share.All, Colours.Rarity(5), -lost);
        float gone = bar.Size.X * lost.Parts / Share.Whole;
        _print.Hatch(new Rect2(bar.End.X - gone, bar.Position.Y, gone, bar.Size.Y).Grow(-2), Colours.Bad);
        _print.Text(Numbers.Percent(-lost), new(bar.End.X + 8, y, PercentWide - 8, RowHigh), 24, Colours.Bad, align: HorizontalAlignment.Right);
        return Chips(part, new(46, y + RowHigh), new(46, y + RowHigh), wide, y + RowHigh);
    }

    /// <summary>The traits that change one part of it, one after the other.</summary>
    /// <param name="at">Where the first stands if there is room, else it goes to the next line.</param>
    /// <param name="next">Where the next line begins.</param>
    /// <param name="end">How far down it is without any.</param>
    private float Chips(RecoveryPart part, Vector2 at, Vector2 next, float wide, float end)
    {
        foreach (TraitWeighs one in _of!.Traits.Where(one => one.Part == part))
        {
            string name = Say(one.Trait.Name), does = Say(DoesOf(one));
            float first = Wide(name), second = Wide(does), whole = ChipHigh + first + second + 20;
            if (at.X + whole > wide && at.X > next.X) at = next;
            _print.Frame(new(at, whole, ChipHigh), Colours.Card, Colours.Ink.Lerp(Colours.Card, .45f), 1.5f, 8);
            Put("icons/" + Signs.Of(one.Trait, _gender), new(at.X + 5, at.Y + 3, ChipHigh - 6, ChipHigh - 6));
            _print.Text(name, new(at.X + ChipHigh + 4, at.Y, first + 1, ChipHigh), Letters, Colours.Ink, Weight.Bold);
            _print.Text(does, new(at.X + ChipHigh + first + 10, at.Y, second + 1, ChipHigh), Letters, one.By > Share.None ? Colours.Bad : Colours.High, Weight.Bold);
            end = Math.Max(end, at.Y + ChipHigh + Gap);
            at = at with { X = at.X + whole + Gap };
        }
        return end;
    }

    private const int Letters = 18;

    private static float Wide(string text) => Kit.Type.Of(Weight.Bold).GetStringSize(text, fontSize: Letters).X;

    /// <summary>In words: "25% longer", "50% more". A sign alone didn't say what it changes.</summary>
    private static Line DoesOf(TraitWeighs one)
    {
        (string, Said) by = ("percent", Amount.Of((int)(Math.Abs(one.By.Parts) * 100 / Share.Whole)));
        bool isMore = one.By > Share.None;
        return one.Part == RecoveryPart.Weeks ? isMore ? Line.Of("people/longer", by) : Line.Of("people/shorter", by) : isMore ? Line.Of("people/more", by) : Line.Of("people/less", by);
    }

    private void Put(string key, Rect2 where)
    {
        Icon icon = Icon.OfPicture(_kit, key, null, where);
        _icons.Add(icon);
        AddChild(icon);
    }

    private string Say(Line line) => _kit.Book.Say(line);
}
