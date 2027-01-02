using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fame;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit.Layers;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>What a week did for the company's name: small steps lie over the report, and a new tier comes before the newspaper (v6-screens.md, "After End Week").</summary>
internal sealed partial class OpenGame
{
    private static string PaintingOf(Key<Tier> tier) => "painting/" + tier;

    /// <summary>Who came back from retirement with this week. None: nobody, or they were greeted.</summary>
    private Id<Unit>? _isBack;

    /// <summary>"Ann is back!", once the report and the paper are read and the fort is in sight again.</summary>
    private void GreetWhoIsBack(Reading reading)
    {
        if (_isBack is not { } back || !_open.IsGroundOnTop) return;
        _isBack = null;
        _toasts.Say(_kit, Line.Of("mail-room/back-again", ("who", new Somebody(back))), Tone.Good, $"people/{reading.Unit(back).Look}/face-1");
    }

    private void ShowWeek(GameSession game, FortPageView view)
    {
        _isBack = game.Reading.NewsOfRetirement(game.Reading.Week()).Returner?.Unit;
        StepsReached? reached = game.Reading.StepsReached();
        if (reached?.Tier is { Begun: var begun }) PaintFort(game, view, begun);
        // Everybody begins as Unknown: it is painted, and nobody cheers for it.
        if (reached?.Tier is { Level: > 1 } tier)
            // While the report is read the AI may still answer: so what they say is asked only then.
            OpenReport(Line.Of("report/next-week"), () => OpenTier(tier, Task.Run(SaysOf(game.Reading))));
        else OpenReport(Line.Of("report/next-week"), ToPaper);
        if (reached?.Small is { } small) SmallStepBox.Open(_kit, _open, small);
    }

    private void ToPaper()
    {
        _open.CloseTop();
        OpenPaper(null);
    }

    private void OpenTier(NewTier tier, Task<IReadOnlyList<(Id<Unit>, Greeting)>> says)
    {
        _open.CloseTop();
        OpenPage(() => new NewTierPage(_kit, tier, () => _paintings.Of(tier.Key), says, one => { if (one is { Voice: { } voice, Clip: { } clip }) _sounds?.Say(voice, clip, cutsIn: true); }, ToPaper));
    }

    /// <summary>The fort as it stands on the day a tier is reached (point 2394).</summary>
    private async void PaintFort(GameSession game, FortPageView view, Seq<Key<Tier>> tiers)
    {
        string? name = await _paintings.Paint(this, _kit, view.Fort);
        if (name is null || !IsInstanceValid(this) || _game != game) return;
        foreach (Key<Tier> tier in tiers) game.Desk.Set(PaintingOf(tier), name);
    }

    /// <summary>What a few say of it, in their order. Who says what is asked at once; what is returned takes the lines from the disk.</summary>
    private Func<IReadOnlyList<(Id<Unit>, Greeting)>> SaysOf(Reading reading)
    {
        (Id<Unit> Unit, string? Voice, Func<SpokenLine?> Says)[] some = [.. (reading.LastReport()?.AtNewTier ?? []).Select(one => (one.By, reading.Unit(one.By).Voice?.Name, _words.SaidFor(reading, one)))];
        return () => [.. from one in some let line = one.Says() where line is not null select (one.Unit, new Greeting(line.Says, one.Voice, line.Expression?.Name))];
    }
}
