using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Teaching;

/// <summary>Somebody who could teach it: how good they are, where they work, how far they could bring the pupil, and in how many weeks.</summary>
internal sealed partial class TeacherRow : PersonPaper
{
    public const float High = 60;
    private static readonly Rect2 Face = new(20, 4, 52, 52);
    private readonly PictureBox _face;
    private TeacherView? _of;
    private Key<Skill> _with;

    public TeacherRow(KitTools kit, Action<PersonView> picks) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), picks) { }

    private TeacherRow(KitTools kit, PictureBox face, Action<PersonView> picks) : base(kit, face, picks) => (_face, face.Position, face.Size) = (face, Face.Position, Face.Size);

    public void Show(TeacherView of, Key<Skill> with, bool isPicked)
    {
        if (of == _of && with == _with && isPicked == IsPicked) return;
        (_of, _with) = (of, with);
        Show(of.Who, SortBy.Level, isPicked);
        Again();
    }

    public override void _Draw()
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, IsPicked ? Colours.Ink : null);
        look.BgColor = IsPicked ? Colours.PickedCard : State == PressState.Under ? Colours.Under.Ground : Colours.Card;
        if (IsPicked) look.SetBorderWidthAll(4);
        DrawStyleBox(look, new(Vector2.Zero, Size));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5));
    }

    protected override void Lay(PersonView person)
    {
        const float Side = 34, Number = 40;
        float top = (High - Side) / 2, end = Size.X - 12;
        StripPlace = new(2, 2, 14, High - 4);
        _face.Key = $"people/{person.Look}/face-1";
        Between.Frame(Face.Grow(1), Colors.Transparent, Colours.Ink, 2, 4);
        Stamp(person, Face);
        if (person.IsHurt) Put(Signs.Is + "hurt", Line.Of("people/hurt"), Face.End.X - 16, 2, 20);
        Under.Text(person.Name, new(84, 0, 128, High), 21, Colours.Ink);

        Put(Signs.Of(_with), Line.Of($"units/skills/{_with}/name"), 218, top, Side);
        Under.Text($"{_of!.Level}", new(218 + Side + 4, 0, 30, High), 22, Colours.Ink);
        (string place, Line says) = PlaceOf(person);
        Put(place, says, 306, top, Side);

        Under.Text(_of.Weeks is { } weeks ? $"{weeks}" : Say(Line.Of("teaching/over")), new(end - Number, 0, Number, High), 22, Colours.Ink);
        Put("time/weeks-left", Line.Of("teaching/weeks"), end - Number - Side - 2, top, Side);
        if (_of.UpTo is { } upTo) Under.Text(Say(Line.Of("teaching/up-to", ("level", Amount.Of(upTo)))), new(350, 0, end - Number - Side - 10 - 350, High), 18, Colours.Low, Weight.Bold, HorizontalAlignment.Right);
    }

    private void Put(string key, Line says, float x, float y, float side) => Sign(key, says, new(x, y, side, side));
}
