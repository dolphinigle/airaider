using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Items;

/// <summary>Somebody who could get the item, and what it would do for them; or why it does nothing.</summary>
internal sealed partial class UserRow : PersonPaper
{
    public const float High = 78;
    private const float Left = 102, Line2 = 40, Side = 30;
    private static readonly Rect2 Face = new(22, 5, 68, 68);
    private readonly PictureBox _face;
    private UserView? _of;

    public UserRow(KitTools kit, Action<PersonView> picks) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), picks) { }

    private UserRow(KitTools kit, PictureBox face, Action<PersonView> picks) : base(kit, face, picks) => (_face, face.Position, face.Size) = (face, Face.Position, Face.Size);

    public void Show(UserView of, bool isPicked)
    {
        if (of == _of && isPicked == IsPicked) return;
        _of = of;
        Show(of.Who, SortBy.Level, isPicked);
        WhyNot = of.WhyNot is { } why ? [why] : [];
        Modulate = of.WhyNot is null ? Colors.White : new(1, 1, 1, .6f);
        Again();
    }

    public override void _Draw()
    {
        bool isUnder = State is PressState.Under or PressState.Pressed;
        Framed.Card(this, new(Vector2.Zero, Size), IsPicked ? Colours.PickedCard : isUnder ? Colours.Under.Ground : Colours.Card, IsPicked ? Colours.Picked : Colours.Ink);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5));
    }

    protected override void Lay(PersonView person)
    {
        StripPlace = new(2, 2, 16, High - 4);
        _face.Key = $"people/{person.Look}/face-1";
        Between.Frame(Face.Grow(1), Colors.Transparent, Colours.Ink, 2, 4);
        Stamp(person, Face);
        if (person.Captive is null) Over.Disc(LevelOf(person), Face.Position + new Vector2(14, Face.Size.Y - 14), 15);
        Under.Text(person.Name, new(Left, 5, Size.X - Left - 10, 32), 24, Colours.Ink);
        if (_of is not { } of) return;
        if (of.WhyNot is { } why) Under.Text(Say(why), new(Left, Line2, Size.X - Left - 10, Side), 19, Colours.Faint, Weight.Bold);
        else if (of.Ways.Count > 1) Ways(person, of.Ways);
        else Brings(of.Ways[0].May);
    }

    /// <summary>There is something to choose: all their skills with the level, or what hurts them.</summary>
    private void Ways(PersonView person, Seq<UseWay> ways)
    {
        if (ways[0].Skill is null)
        {
            Under.Text(string.Join(", ", ways.Where(way => way.WhyNot is null).Select(way => Say(way.Which!))), new(Left, Line2, Size.X - Left - 10, Side), 19, Colours.Ink, Weight.Bold);
            return;
        }
        float step = Math.Min(64, (Size.X - Left - 10) / ways.Count), x = Left;
        foreach (UseWay way in ways)
        {
            SkillView skill = person.Skills.First(one => one.Skill == way.Skill);
            Sign(Signs.Of(skill.Skill), way.Which, new(x, Line2, Side, Side));
            Under.Text($"{skill.Own}", new(x + Side + 2, Line2, step - Side - 4, Side), 19, way.WhyNot is null ? Colours.Ink : Colours.Faint);
            x += step;
        }
    }

    private void Brings(Seq<MayView> may)
    {
        if (may[0] is { Skill: { } skill, From: { } from, To: not null })
        {
            const float Star = 21;
            float x = Left + Side + 8;
            Sign(Signs.Of(skill), Line.Of($"units/skills/{skill}/name"), new(Left, Line2, Side, Side));
            Under.Stars(new Vector2(x, Line2 + 4), Star, from);
            x += Stars.Wide(from, Star) + 8;
            foreach ((int at, MayView one) in may.Index())
            {
                if (at == 0) Under.Arrow(new(x, Line2 + 5, 22, 20), Colours.Faint);
                else Under.Text(Say(Line.Of("inventory/or")), new(x, Line2, 24, Side), 18, Colours.Faint, Weight.Bold);
                x += 30;
                Under.Stars(new Vector2(x, Line2 + 4), Star, one.To!.Value);
                x += Stars.Wide(one.To.Value, Star) + 8;
            }
            return;
        }
        if (may.Count == 1)
        {
            Under.Text(Say(may[0].What), new(Left, Line2, Size.X - Left - 10, Side), 19, Colours.High, Weight.Bold);
            return;
        }
        // Chance decides: everything it could be about, once.
        List<(string Key, Line Name)> signs = [.. may.Select(UsePlate.SignOf).OfType<(string, Line)>().DistinctBy(sign => sign.Item1)];
        float each = Math.Min(Side + 6, (Size.X - Left - 10) / Math.Max(1, signs.Count));
        foreach ((int at, (string key, Line name)) in signs.Index()) Sign(key, name, new(Left + at * each, Line2, each - 2, Side));
    }
}
