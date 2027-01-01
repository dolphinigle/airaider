using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>They leave: the one in front shouts and everybody cheers, two say what is on their mind, and out they march (docs/design/concept-art.md, "Leaving on a quest").</summary>
internal sealed partial class LeavingScene : GateScene
{
    private const double AfterTheShout = .45, BetweenLaughs = .5;
    private const int MostLaugh = 2;

    public LeavingScene(PlayTools tools) : base(tools)
    {
        At = Fades;
        Time.At(At, () =>
        {
            Tools.Heard?.At("squad-leaves");
            foreach (int place in Places) Ours(place).Take("celebrate");
        });
        At += AfterTheShout;
        double shouts = At;
        foreach (Spoken line in tools.Show.Leaving.Where(line => line.When == SaidWhen.Shout)) Say(line, "celebrate", staysSo: true);
        // A few of the others laugh, each in their own voice.
        foreach ((int number, GoerView goer) in tools.Show.Squad.Skip(1).Take(MostLaugh).Index())
            Time.At(shouts + (At - shouts) * .6 + number * BetweenLaughs, () => Tools.Heard?.Say(goer.Voice?.Name, "laughing"));
        Time.At(At, () => { foreach (int place in Places) Ours(place).Take("idle"); });
        foreach (Spoken line in tools.Show.Leaving.Where(line => line.When == SaidWhen.Leaving)) Say(line);
        WalkOut();
        Time.At(At, () => Tools.Heard?.At("squad-gone"));
        GoDark();
    }
}
