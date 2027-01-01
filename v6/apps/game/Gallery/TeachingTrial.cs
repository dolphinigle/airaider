using Misfits.Captives;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Teaching;
using Misfits.Training;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The teaching screen, whose buttons do what they say: <c>--kit=teaching</c> as it opens, <c>teaching:running</c> with a lesson just begun, <c>teaching:taken</c> with
/// every place taken, <c>teaching:captive</c> and <c>teaching:thrall</c> with a captive, <c>teaching:instead</c> with another who is at it already, and after another colon
/// the company (tools/saves), else "full".
/// </summary>
internal static class TeachingTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        (Rules rules, Reading game) = SomeCompany.ToPlay(parts.ElementAtOrDefault(2) ?? "full");
        kit.Book.Game = game;
        TeachingPage? page = null;
        page = new(kit, new(() => game, Does, (_, _, _) => { }, _ => { }, _ => { }), TeachingPage.AtFirst, _ => { }, asked: null, _ => { }, () => { });
        LessonAsked? asked = Prepare(parts.ElementAtOrDefault(1) ?? "");
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        Show();
        if (asked is not null) page.Ask(asked);

        LessonAsked? Prepare(string how)
        {
            Seq<Id<Unit>> captives = game.NewestCaptives();
            switch (how)
            {
                case "running":
                    return Begin(1) is [var first, ..] ? new(first, null) : null;
                case "taken":
                    Begin(int.MaxValue);
                    return Best(game, Units.Standing.Merc) is { } next ? new(next, null) : null;
                case "captive":
                    return new(captives[0], new LessonWish.Become(Units.Standing.Merc));
                case "thrall":
                    return new(captives[0], new LessonWish.Become(Units.Standing.Thrall));
                case "instead":
                    if (game.LessonCard(new(captives[0], new LessonWish.Become(Units.Standing.Merc))).Start is { } convert) Does(convert);
                    return new(captives[1], new LessonWish.Become(Units.Standing.Merc));
                default:
                    return null;
            }
        }

        List<Id<Unit>> Begin(int most)
        {
            List<Id<Unit>> begun = [];
            foreach (Command start in Lessons(() => game).TakeWhile(_ => begun.Count < most)) if (Does(start)) begun.Add(((Teach)start).Pupil);
            return begun;
        }

        bool Does(Command command)
        {
            Result done = rules.Apply(game, command);
            if (done.Refused is not null) return false;
            kit.Book.Game = game = rules.Read(done.State);
            if (page!.IsInsideTree()) Show();
            return true;
        }

        void Show() => page.Show(game.FortPageView(coming: null), coming: null);
    }

    /// <summary>The best lesson of one after another, as long as there is a free place for it. Each is to be begun before the next is asked for.</summary>
    public static IEnumerable<Command> Lessons(Func<Reading> game)
    {
        foreach (Units.Standing whom in new[] { Units.Standing.Merc, Units.Standing.Thrall })
            while (Best(game(), whom) is { } pupil && game().LessonCard(new(pupil, null)).Start is { } start) yield return start;
    }

    private static Id<Unit>? Best(Reading game, Units.Standing whom) => game.TeachingView().People.By(TeachingPage.AtFirst.By).FirstOrDefault(person => person.Standing == whom && person.Learns is { Best: not null })?.Unit;
}
