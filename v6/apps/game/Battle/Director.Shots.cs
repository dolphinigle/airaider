using Godot;
using Misfits.Fight;

namespace Misfits.Game.Battle;

/// <summary>What is shot or thrown: it leaves the hand, flies, and lands.</summary>
internal sealed partial class Director
{
    private void Shoot(Actor by, Who[] struck, Sheet.Blow way, Element element, double leaves, double lands)
    {
        Sheet.Flies what = way.Flies ?? new("ball", 1, null, null);
        if (Flyer.IsThere(what))
            foreach (Who who in struck) _time.At(lands, () => Place(Flyer.ThereOf(what), Reach.Inside(_stage[who], by.PointOf("chest")), StruckWide, null, element, isBlow: true));
        else
            foreach (Who who in struck)
                for (int number = 0; number < Math.Clamp(what.Count ?? 1, 1, MostAtOnce); number++)
                {
                    double after = what.Together ? 0 : number * OneAfterTheOther;
                    Fling(what, element, way.Sheds, by, who, leaves + after, lands + after, number);
                }
    }

    /// <summary>One thing flies from them to whom it strikes.</summary>
    private void Fling(Sheet.Flies what, Element element, string? sheds, Actor by, Who who, double leaves, double lands, int number = 0)
    {
        Flyer? flyer = null;
        Vector2 from = default, to = default;
        _time.At(leaves, () =>
        {
            from = by.Pose == "attack" && by.Marks.Poses["attack"].Leaves is { Length: > 0 } hands ? by.OnStage(by.Marks.In("attack", hands[number % hands.Length].At)) : by.Marks.Weapon(by.Pose) is { } weapon ? by.OnStage(weapon.Held.Tip) : by.PointOf("handR");
            to = Reach.Inside(_stage[who], by.PointOf("chest")) + new Vector2(0, number * 9 * by.Centimetre);
            _stage.Add(flyer = new(what, element, sheds, by.Centimetre, _missiles));
            if (element.Glows is { } glows) Scatter(glows == "flame" ? "embers" : glows, from, 20, by.Centimetre);
        });
        _time.Over(leaves, lands - leaves, share =>
        {
            flyer!.Fly(from, to, share);
            if (share < 1) return;
            if (flyer.Drawn is { Thing.GoesThrough: true }) FliesOn(flyer, from, to, lands - leaves);
            else flyer.QueueFree();
            if (flyer.Drawn is { Hit: not null } drawn) Sticks(new(drawn, _stage[who], to, to - from, flyer.Colour, by.Centimetre), Stuck.For(drawn.Thing));
        });
    }

    /// <summary>Through whom it struck and out of the picture.</summary>
    private void FliesOn(Flyer flyer, Vector2 from, Vector2 to, double took)
    {
        float way = to.X - from.X, farther = ((way > 0 ? BattleStage.Wide : 0) - to.X) / (way == 0 ? 1 : way) + .1f;
        _time.Over(_time.Now, took * farther, share =>
        {
            flyer.Fly(from, to, 1 + farther * share);
            if (share >= 1) flyer.QueueFree();
        });
    }

    private void Sticks(Stuck stuck, float seconds)
    {
        _stage.Add(stuck);
        _time.Over(_time.Now, seconds, share =>
        {
            stuck.Pass(share * seconds);
            if (share >= 1) stuck.QueueFree();
        });
    }
}
