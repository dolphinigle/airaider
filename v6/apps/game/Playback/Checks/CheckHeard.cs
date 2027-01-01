using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Sound;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback.Checks;

/// <summary>What is heard of a check, moment by moment (the accepted mock, E-0794; by skill: content/sound/checks.json). What runs on ends with it.</summary>
internal sealed class CheckHeard(Heard heard, CheckStop stop) : IDisposable
{
    private const string Whoosh = "check/whoosh", Clang = "check/clang", Thump = "effect/heavy-thump-on-wood";
    private readonly List<Loop?> _running = [];
    private readonly CheckSound _how = heard.Check(stop.Skill.Name);

    /// <summary>How hard the picture shakes, 0 to 1.</summary>
    public float Shakes => _how.Shakes;

    public void Lay(Timeline time, double begins)
    {
        (double first, double second, double last) = (CheckBeats.Hits[0], CheckBeats.Hits[1], CheckBeats.Last);
        bool isWood = stop.About?.Sounds.Struck is null or "wood", isBlade = stop.How.Pose == CurioPose.Attack && isWood && _how.Ready[0].StartsWith("check/", StringComparison.Ordinal);
        float hard = .4f + .6f * Shakes;
        foreach ((int number, double ready) in CheckBeats.Ready.Index()) At(ready - .02, _how.Ready[number % _how.Ready.Length], .9f + .1f * number);
        At(CheckBeats.Falls + .18, Thump, .55f);
        foreach ((int hit, double strikes) in CheckBeats.Hits.Index())
        {
            At(strikes - (hit == 2 ? .16 : .14), Whoosh, (.5f + .15f * hit) * hard);
            At(strikes, StrokeOf(hit, isBlade), hit == 0 ? .9f : 1);
            if (stop.How.Pose == CurioPose.Attack && !isWood) At(strikes, $"struck/{stop.About!.Sounds.Struck}", .9f);
            if (isBlade && hit < 2) At(strikes, Clang, .35f + .1f * hit);
        }
        At(first + .03, "check/sharp-run", .3f);
        Runs(first + .02, stop.IsPassed ? CheckBeats.Leaves - .05 : last + .1, "element/fire-hold", .45f);
        if (stop.How.Work is { } work && Hearing.RunsOn(heard.About(work)?.Plays)) Runs(.3, last + .2, work, .6f * Hearing.Of(stop.How.Loud));
        if (stop.IsPassed)
        {
            if (isWood && stop.How.Pose is CurioPose.Attack) At(last, "effect/wood-breaks", 1);
            At(last + .04, "element/fire-big", 1);
            At(last + .28, Thump, .8f);
            Runs(last + .4, CheckBeats.Leaves + .05, "effect/fire-crackling", .5f);
            if (stop.Prize is not null) At(last + .84, Whoosh, .5f);
        }
        else
        {
            At(last, Clang, 1);
            At(last + .14, "effect/wood-breaks", .5f);
            At(last + .28, Thump, .9f);
        }

        void At(double when, string? sound, float loud) => time.At(begins + when, () => heard.Play(sound, loud));

        void Runs(double from, double until, string sound, float loud)
        {
            Loop? one = null;
            time.At(begins + from, () => _running.Add(one = heard.Run(sound, loud)));
            time.At(begins + until, () =>
            {
                one?.End();
                _running.Remove(one);
            });
        }
    }

    /// <summary>What is done at this very thing sounds of that; otherwise of the skill.</summary>
    private string StrokeOf(int hit, bool isBlade) => !isBlade && stop.How.Work is { } work && !Hearing.RunsOn(heard.About(work)?.Plays) ? work : _how.Strokes[hit % _how.Strokes.Length];

    public void Dispose()
    {
        foreach (Loop? one in _running) one?.End();
        _running.Clear();
    }
}
