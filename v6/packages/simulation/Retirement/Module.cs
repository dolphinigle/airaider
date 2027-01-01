using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>Which merc retires, what becomes of them, and who is called back. The people themselves stay in Units.</summary>
public sealed class RetirementModule : Module
{
    /// <summary>After everybody who leaves has left, so that it is known who still speaks of them.</summary>
    public static readonly Step ComeBack = new("the retired come back", Returning.ComeBack, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<KeepsRetired>();
        to.Content<NewHome>("retirement/homes");
        to.Content<NewJob>("retirement/jobs");
        to.Content<LetterVoice>("retirement/voices");
        to.Content<LetterMemory>("retirement/memories");
        to.Numbers<RetirementNumbers>("retirement/numbers");
        ContentRules.Add(to);
        to.Language<Letter>();
        to.Says<WrittenLetter>();
        to.Says<LetterFromAi>();
        to.Part(RetirementState.Epilogues.Table);
        to.Part(RetirementState.News.Table);
        to.Part(RetirementState.Coming.Part);
        to.Condition<SomebodyRetired>((reading, _, _) => reading.Retired().Count > 0);
        to.Condition<RetiredLivesIn>((reading, asked, _) => reading.RetiredIn(asked.Home).Any());
        Orders.Add(to);
        to.Hear<LeavingTakenBack>((change, back) =>
        {
            // Their epilogue is kept for the day they do retire, and its answer still comes in.
            if (back.By == Departure.Retired) change.ChangeNews(news => news with { Leaver = null });
        });
        to.Hear<UnitLeft>((change, left) =>
        {
            // They were to retire as the week ends, and something else came first.
            if (left.By != Departure.Retired) change.ChangeNews(news => news.Leaver?.Unit == left.Unit ? news with { Leaver = null } : news);
        });
        to.Hear<UnitForgotten>((change, gone) => change.Drop(RetirementState.Epilogues, gone.Unit));
        AddRequests(to);
    }

    private static void AddRequests(Registry to)
    {
        to.Whom<AfterTheCompany>();
        to.Says<EpilogueDealt>();
        to.Says<ReturnDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Subject: AfterTheCompany about } request) return;
            if (request.Dealt is EpilogueDealt epilogue) epilogue.Take(change, about.Unit, request);
            else if (request.Dealt is ReturnDealt back) back.Take(change, about.Unit, request);
            change.CloseRequest(request.Id);
        });
    }
}
