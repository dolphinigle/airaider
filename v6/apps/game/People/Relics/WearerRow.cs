using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Relics;

/// <summary>Somebody beside the relic in hand: all that it would change for them, what they wear now, and the button that gives it.</summary>
internal sealed partial class WearerRow : PersonPaper
{
    public const float High = 92;
    private const float Left = 116, ButtonWide = 118, Worn = 62;
    private static readonly Rect2 Face = new(22, 5, 82, 82);
    private readonly PictureBox _face;
    private readonly DeedButton _gives;
    private WearerView? _of;

    /// <param name="does">Gives it, or takes it off.</param>
    public WearerRow(KitTools kit, Action<PersonView> picks, Action<WearerView> does) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), picks, does) { }

    private WearerRow(KitTools kit, PictureBox face, Action<PersonView> picks, Action<WearerView> does) : base(kit, face, picks)
    {
        (_face, face.Position, face.Size) = (face, Face.Position, Face.Size);
        AddChild(_gives = new(kit, () => does(_of!)));
    }

    public void Show(WearerView of, bool isPicked)
    {
        if (of == _of && isPicked == IsPicked) return;
        _of = of;
        Show(of.Who, SortBy.Level, isPicked);
        Line says = of.HasIt ? Line.Of("relics-page/off") : of.Who.Relic is null ? Line.Of("relics-page/give") : Line.Of("relics-page/swap");
        _gives.Show(new(says, null, null, null, of.HasIt ? Deed.Plain : Deed.Main), of.WhyNot);
        Again();
    }

    public override void _Draw()
    {
        Color ground = IsPicked || _of is { HasIt: true } ? Colours.PickedCard : State is PressState.Under or PressState.Pressed ? Colours.Under.Ground : Colours.Card;
        Framed.Card(this, new(Vector2.Zero, Size), ground, IsPicked ? Colours.Picked : Colours.Ink);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5));
    }

    protected override void Lay(PersonView person)
    {
        StripPlace = new(2, 2, 16, High - 4);
        _face.Key = $"people/{person.Look}/face-1";
        Between.Frame(Face.Grow(1), Colors.Transparent, Colours.Ink, 2, 4);
        Stamp(person, Face);
        Over.Disc(LevelOf(person), Face.Position + new Vector2(16, Face.Size.Y - 16), 16);
        (_gives.CustomMinimumSize, _gives.Position, _gives.Size) = (Vector2.Zero, new(Size.X - ButtonWide - 10, 18), new(ButtonWide, High - 36));
        float end = Size.X - ButtonWide - Worn - 26;
        Under.Text(person.Name, new(Left, 5, end - Left, 32), 24, Colours.Ink);
        Relic(person, new(end + 8, (High - Worn) / 2, Worn, Worn), Under, hasEmpty: true);
        if (_of is not { } of) return;
        if (of.Changes.Count == 0) Under.Text(Say(Line.Of("relics-page/nothing")), new(Left, 42, end - Left, 30), 18, Colours.Faint, Weight.Bold);
        else Chips(of.Changes, new(Left, 42, end - Left, High - 48));
    }

    /// <summary>In one line as large as they fit, in two when there are many.</summary>
    private void Chips(Seq<ChangeView> changes, Rect2 where)
    {
        const float Gap = 6;
        int inARow = changes.Count <= 3 ? 3 : (changes.Count + 1) / 2, rows = changes.Count <= 3 ? 1 : 2;
        float wide = (where.Size.X - (inARow - 1) * Gap) / inARow, high = rows == 1 ? 34 : (where.Size.Y - 3) / 2;
        foreach ((int at, ChangeView change) in changes.Index())
        {
            Rect2 box = new(where.Position + new Vector2(at % inARow * (wide + Gap), at / inARow * (high + 3)), wide, high);
            Under.Frame(box, Colours.Paper, Colours.Low with { A = .5f }, 1.5f);
            Sign(RelicSigns.Of(change.What), change.What.Name, new(box.Position + new Vector2(4, 2), high - 4, high - 4));
            float from = box.Position.X + high + 4, left = box.End.X - from - 4, now = 0;
            int size = (int)(high * .6f);
            if (change.Now is { } has) now = Under.Text(Numbers.Fine(has), new(from, box.Position.Y, left * .45f, high), size, Colours.Ink) + 5;
            Under.Text(RelicSigns.Says(change.Plus, change.Share), new(from + now, box.Position.Y, left - now, high), size, change.IsBetter ? Colours.High : Colours.Bad);
        }
    }
}
