using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fortune.Stays;

/// <summary>Somebody in the list of those who wait: enough to compare them at a glance. The main skill and the attribute it goes by are framed.</summary>
internal sealed partial class NewcomerRow : PersonPaper
{
    public const float High = 110;
    private const float Edge = 10;
    private static readonly Rect2 Face = new(36, 7, 96, 96);
    private readonly PictureBox _face;
    private NewcomerView? _of;

    public NewcomerRow(KitTools kit, Action<PersonView> picks) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), picks) { }

    private NewcomerRow(KitTools kit, PictureBox face, Action<PersonView> picks) : base(kit, face, picks) => (_face, face.Position, face.Size) = (face, Face.Position, Face.Size);

    public void Show(NewcomerView of, bool isPicked)
    {
        if (of == _of && isPicked == IsPicked) return;
        _of = of;
        Show(of.Who, SortBy.Level, isPicked);
        Again();
        Modulate = of.IsLeaving ? new(1, 1, 1, .62f) : Colors.White;
    }

    public override void _Draw()
    {
        Rect2 all = new(Vector2.Zero, Size);
        Framed.Card(this, all, IsPicked ? Colours.PickedCard : State == PressState.Under ? Colours.Under.Ground : Colours.Card, IsPicked ? Colours.Picked : Colours.Ink);
        DrawFocus(all.Grow(-5));
    }

    protected override void Lay(PersonView person)
    {
        const float Left = 142, Skill = 34, Foot = 70;
        NewcomerView of = _of!;
        StripPlace = new(2, 2, StripWide, Size.Y - 4);
        _face.Key = $"people/{person.Look}/face-1";
        Between.Frame(Face.Grow(1), Colors.Transparent, Colours.Rarity(person.Star.Whole), 4, 4);
        Stamp(person, Face);

        float end = Size.X - Edge, right = end - 50;
        Under.Text(person.Name, new(Left, 2, right - Left - 60, 36), 27, Colours.Ink);
        Under.Stars(new(Left, 40), 24, person.Star);
        float x = Left + Stars.Wide(person.Star, 24) + 14;
        Sign(Signs.Of(person.People), Line.Of($"units/peoples/{person.People}/name"), new(x, 37, 30, 30));
        Sign(Signs.Of(person.Gender), person.Gender == Units.Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), new(x + 34, 37, 30, 30));

        Sign("time/weeks-left", Line.Of("fortune/stays/waits", ("weeks", Amount.Of(of.WeeksLeft))), new(right - 64, 6, 30, 30));
        Under.Text($"{of.WeeksLeft}", new(right - 32, 4, 26, 34), 24, of.WeeksLeft == 1 ? Colours.Bad : Colours.Ink);
        Sign(Signs.Is + (of.IsRecruit ? "merc" : "captive"), of.IsRecruit ? Line.Of("fortune/recruit") : Line.Of("fortune/captive"), new(right, 6, 50, 50));

        string works = Numbers.Rounded(of.WorksFrom.Now);
        float wide = 40 + WidthAt(works, 22) + 8;
        InAFrame(new(end - wide, Foot, wide, Skill), Signs.Of(of.WorksFrom.Attribute), Line.Of($"units/attributes/{of.WorksFrom.Attribute}/name"), works);
        LaySkills(person, new(Left, Foot, end - wide - Left - 8, Skill));
    }

    private void LaySkills(PersonView person, Rect2 where)
    {
        float each = Math.Min(78, where.Size.X / person.Skills.Count);
        foreach ((int at, SkillView skill) in person.Skills.Index())
        {
            string stars = skill.Star.IsHalf ? $"{skill.Star.Whole}½" : $"{skill.Star.Whole}";
            Rect2 place = new(where.Position.X + at * each, where.Position.Y, each - 4, where.Size.Y);
            Line name = Line.Of($"units/skills/{skill.Skill}/name");
            if (at == 0) InAFrame(place, Signs.Of(skill.Skill), name, stars);
            else Beside(place, Signs.Of(skill.Skill), name, stars);
        }
    }

    private void InAFrame(Rect2 place, string sign, Line name, string number)
    {
        Under.Frame(place, Colours.Picked with { A = .28f }, Colours.Ink, 2, 6);
        Beside(place, sign, name, number);
    }

    private void Beside(Rect2 place, string sign, Line name, string number)
    {
        float high = place.Size.Y - 4;
        Sign(sign, name, new(place.Position + new Vector2(3, 2), high, high));
        Under.Text(number, new(place.Position.X + high + 6, place.Position.Y, place.Size.X - high - 6, place.Size.Y), 22, Colours.Ink);
    }
}
