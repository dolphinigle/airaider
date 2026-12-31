using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Retirement;

/// <summary>Whoever retired is called back, and is there a week later.</summary>
internal static class Returning
{
    public static void CallBack(Change change, Id<Unit> unit)
    {
        change.HoldBed(unit, Standing.Merc);
        change.Set(RetirementState.Coming, new(unit));
        Dice dice = change.Dice("coming back", unit.Number, change.Now.Week());
        Remark? remark = Remarks.About(change, unit, isBack: true);
        Said title = Epilogues.TitleOf(change.Now, dice, unit, change.Now.EpilogueOf(unit)!.Job, "returns");
        Remark ownWords = Remarks.Say(change.Now, dice, unit, change.Now.The<RetirementNumbers>().Moments.IAmBack);
        change.ChangeNews(news => news with { Returner = new(unit, title, ownWords, remark) });
        change.Ask(new AfterTheCompany(unit), ReturnDealt.About(change.Now, unit, remark), standIn: [], AskedFor.NextRound);
    }

    public static void CallOff(Change change, Id<Unit> unit)
    {
        change.GiveUpBed(unit);
        change.Set(RetirementState.Coming, new(Unit: null));
        if (change.Now.RequestOf<ReturnDealt>(new AfterTheCompany(unit)) is { } request) change.CloseRequest(request.Id);
        change.ChangeNews(news => news with { Returner = null });
    }

    /// <summary>After whoever leaves has left.</summary>
    public static void ComeBack(Change change)
    {
        if (change.Now.WhoComesBack() is { } unit)
        {
            change.Set(RetirementState.Coming, new(Unit: null));
            change.Return(unit);
        }
        // Whoever was to say something about it may have left too.
        RetirementNews news = change.Now.NewsOfRetirement(change.Now.Week() + 1);
        if (news.Leaver is { Remark: { } ofLeaver } leaver && !change.Now.IsOfTheCompany(ofLeaver.By))
            change.ChangeNews(told => told with { Leaver = leaver with { Remark = Remarks.About(change, leaver.Unit, isBack: false, isAnother: true) } });
        if (news.Returner is { Remark: { } ofReturner } returner && !change.Now.IsOfTheCompany(ofReturner.By))
            change.ChangeNews(told => told with { Returner = returner with { Remark = Remarks.About(change, returner.Unit, isBack: true, isAnother: true) } });
    }
}
