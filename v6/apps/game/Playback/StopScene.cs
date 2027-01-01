using Godot;
using Misfits.Game.Battle;
using Misfits.Quests;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>A room on the way: they come in, say what they say, do what there is to do, and go on.</summary>
internal abstract partial class StopScene : Scene
{
    private const float EnvoyStands = 1420;
    private const double EnvoyGoes = .5;
    private readonly StopView _stop;
    private readonly StopView? _next;

    protected StopScene(PlayTools tools, StopView stop, IReadOnlyList<string> foes) : base(tools, tools.PlaceOf(stop.Where), foes, StepOf(tools.Show.Quest, stop.Where))
    {
        (_stop, _next) = (stop, tools.Show.Stops.SkipWhile(one => one != stop).Skip(1).FirstOrDefault());
        Time.At(0, () => Tools.Heard?.At("room-changes"));
        At = Fades / 2;
        WalkIn();
        if (stop.Number == 0 && tools.Show.Envoy is { } envoy && tools.Words.Opening is { } opening) Hear(envoy, opening, foes.Count);
        foreach (Spoken line in stop.Before.AsEnumerable()) Say(line);
    }

    /// <summary>After what there was to do: who is hurt, what they say, and on.</summary>
    protected void GoOn()
    {
        foreach (WoundView wound in _stop.Wounds.AsEnumerable()) Gain(Tools.PlaceOf(wound.Unit), new(Tools.Kit, "company-numbers/injuries", Tools.Kit.Book.Say(wound.Name), wound.Star, isBad: true), "wounded");
        foreach (Spoken line in _stop.After.AsEnumerable()) Say(line);
        // The treasure lies in the same room, behind the last of them.
        if (_next is TreasureStop) return;
        if (_next is not null) WalkOut();
        else if (Tools.Show.Home.IsWon) Cheer(Places.Where(CanMove));
        GoDark();
    }

    /// <summary>Before the first room the envoy tells them what it is about, and one of them answers. The foes aren't there yet.</summary>
    private void Hear(EnvoyView envoy, Content.SpokenLine opening, int foes)
    {
        Actor stands = new(Tools.Kit, $"envoys/{envoy.Drawn}", 1, BattleStage.Centimetre, looksLeft: true, Tools.Sharpness) { Position = new(EnvoyStands, BattleStage.Floor), Home = new(EnvoyStands, BattleStage.Floor) };
        Stage.Add(stands);
        for (int foe = 0; foe < foes; foe++) Stage[new(Side.Foes, foe)].Modulate = Colors.Transparent;
        Say(stands, opening, envoy.Voice, "talk", ribbon: (Tools.Kit.Book.Say(envoy.Of), new(envoy.Cloth)));
        foreach (Spoken line in Tools.Show.Leaving.Where(line => line.When == SaidWhen.ToEnvoy)) Say(line);
        Time.Over(At, EnvoyGoes, share =>
        {
            stands.Modulate = new(1, 1, 1, 1 - share);
            for (int foe = 0; foe < foes; foe++) Stage[new(Side.Foes, foe)].Modulate = new(1, 1, 1, share);
            if (share >= 1) stands.QueueFree();
        });
        At += EnvoyGoes;
    }

    /// <summary>Snow lies on every ground under the open sky but on water, and rain makes earth mud.</summary>
    private static string? StepOf(Quest quest, SettingView where) => (where.Step, where.Cover, quest.Weather.Name) switch
    {
        (null, _, _) => null,
        (not "step-water", Cover.Outdoors, "snowfall" or "blizzard") => "step-snow",
        ("step-dirt", Cover.Outdoors, "rain" or "downpour" or "storm") => "step-mud",
        var (own, _, _) => own,
    };
}
