using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>Rare nicknames, each earned by one deed.</summary>
public sealed class EpithetsModule : Module
{
    /// <summary>Near the end of the week, once everybody has learned and whoever leaves has left.</summary>
    public static readonly Step Look = new("epithets are earned", Earning.Look, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Content<Epithet>("epithets/epithets");
        to.Numbers<EpithetNumbers>("epithets/numbers");
        ContentRules.Add(to);
        to.Language<Nickname>();
        to.Says<WrittenNickname>();
        to.Says<NameInTheList>();
        to.Says<NicknameFromAi>();
        to.Said<OwnEpithet>((reading, own) => reading.NameOf(own.Epithet));
        to.Part(EpithetState.Deeds.Table);
        to.Part(EpithetState.Earned.Table);
        to.Part(EpithetState.First.Table);
        to.Fact<EpithetEarned>();
        AboutPeople.Add(to);
        AboutQuests.Add(to);
        Noting.Add(to);
        AddCommands(to);
        to.Whom<NicknameOf>();
        to.Says<NicknameDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Subject: NicknameOf whose } request) return;
            NicknameDealt.Take(change, whose, request);
            change.CloseRequest(request.Id);
        });
    }

    private static void AddCommands(Registry to)
    {
        to.Command<ShowEpithet>(
            (reading, show) => reading.OwnEpithetsOf(show.Unit).Has(show.Epithet) ? null : Refusal.Because("epithets/not-earned", ("who", new Somebody(show.Unit))),
            (change, show) => change.Put(EpithetState.Earned, show.Unit, change.Now.OwnEpithetsOf(show.Unit) with { Picked = show.Epithet }));
        to.Command<ShowNewestEpithet>(
            (reading, show) => reading.OwnEpithetsOf(show.Unit).Picked is null ? Refusal.Because("epithets/nothing-picked") : null,
            (change, show) => change.Put(EpithetState.Earned, show.Unit, change.Now.OwnEpithetsOf(show.Unit) with { Picked = null }));
        to.Offer<Id<Unit>>((reading, unit) => reading.OwnEpithetsOf(unit) is { All.Count: > 0 } own
            ? [.. own.All.Where(one => one.Epithet != own.Picked).Select(one => new ShowEpithet(unit, one.Epithet)), .. own.Picked is null ? Array.Empty<Command>() : [new ShowNewestEpithet(unit)]] : []);
    }
}
