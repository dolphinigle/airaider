using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Something the AI is asked for about one person. The answer goes where the player's own words go, and until then the game has something for everybody.</summary>
public abstract record AboutOne(Described Who) : Dealt
{
    public sealed override bool IsKeptByAsker => true;

    /// <summary>Puts what was answered where it belongs. The request goes afterwards.</summary>
    internal abstract void Take(Change change, Id<Unit> unit, Request answered);
}

/// <summary>How Units asks the AI, and hears what it says.</summary>
internal static class FromAi
{
    public static void Add(Registry to)
    {
        to.Says<CardDealt>();
        to.Says<AttackWordsDealt>();
        to.Says<ThrallWordsDealt>();
        to.Says<LookWordsDealt>();
        to.Says<PoseWordsDealt>();
        to.Says<SplashDealt>();
        to.Says<SheetDealt>();
        to.Says<VoiceDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Dealt: AboutOne about, Subject: OneUnit one } request) return;
            about.Take(change, one.Unit, request);
            change.CloseRequest(request.Id);
        });
    }

    /// <summary>Nothing is asked where the player wrote all of it.</summary>
    public static void Ask(this Change change, Id<Unit> unit, AboutOne about)
    {
        if (about.Form().Any()) change.Ask(new OneUnit(unit), about, standIn: []);
    }
}
