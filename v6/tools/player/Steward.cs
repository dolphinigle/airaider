using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Records;
using Misfits.Relics;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Player;

/// <summary>What somebody sensible does in a week, by the commands the buttons send. Plain habits, no search for the best: it is here to find what breaks, and no number of the game comes from it.</summary>
internal sealed class Steward(Hands hands, Random random)
{
    private const int LessonsAWeek = 3;

    private readonly Purse _purse = new(hands);

    private Reading Now => hands.Now;

    public void PlansTheWeek()
    {
        OpenWhatCame();
        TakeIn();
        FollowGoals();
        new Mason(hands, _purse).Builds();
        PutToWork();
        new Foreman(hands, _purse).Paints();
        Teach();
        SeeToCaptives();
        HandOutRelics();
        AnswerSideQuests();
        new Captain(hands).SendsASquad();
        new Curious(hands, random).TriesSomethingNew();
        StayWithinManpower();
    }

    private void OpenWhatCame()
    {
        // A chest may hold more that is covered.
        while (Now.Unopened() is { Count: > 0 } covered && hands.Do(new OpenFinds(covered.Select(find => find.Id).ToSeq()))) { }
        foreach ((Item item, _) in Now.Inventoried()) hands.DoFirst(Now.Choices(item).Where(way => way.Refused is null && way.Command is UseItem).Select(way => way.Command));
    }

    /// <summary>Everybody there is room for, the best first. The others may wait for a bed.</summary>
    private void TakeIn()
    {
        foreach (Id<Unit> unit in Now.WhoWaits().Select(one => one.Unit).OrderByDescending(Now.StarOf))
            hands.DoFirst(Now.Choices(unit).Select(way => way.Command).Where(way => way is Hire or Capture));
    }

    /// <summary>The hurt to bed, and then whoever has nothing to do where they get most done; where nobody works yet comes first.</summary>
    private void PutToWork()
    {
        foreach (Id<Unit> unit in Now.Company().Where(unit => Now.WoundsOf(unit).Count > 0 && !Now.IsPatient(unit)))
            hands.DoFirst(Now.Choices(unit).Select(way => way.Command).OfType<GiveJob>().Where(give => !Now.JobOf(give.Seat)!.IsWork));
        Seat[] seats = [.. from building in Now.Buildings()
                           from job in Now.Def(building.Kind).Jobs
                           where job.IsWork
                           let seat = new Seat(building.Kind, job.Name)
                           orderby Now.Def(building.Kind).Can.OfType<FindsRecruits>().Any() ? 0 : 1, Now.Sitting(seat).Count
                           select seat];
        foreach (Seat seat in seats)
        {
            if (Now.FreeSeats(seat) <= 0) continue;
            HashSet<Id<Unit>> idle = [.. Now.WithoutJob()];
            if (Now.Candidates(seat).FirstOrDefault(one => idle.Contains(one.Unit)) is not { } best || !hands.Do(new GiveJob(best.Unit, seat))) continue;
            // Too many at work: a week can't be ended so.
            if (Now.OverManpower() > Amount.Zero) hands.Do(new TakeOffJob(best.Unit));
        }
    }

    private void Teach()
    {
        foreach (Id<Unit> pupil in Now.MostToGain().Take(LessonsAWeek))
            if (Now.BestLesson(pupil) is { Best: { } best } lesson) hands.Do(new Teach(pupil, lesson.Skill, best.Teacher, best.Prospect.UpTo));
    }

    /// <summary>Who can become one of us does; of the others, whoever obeys is sold once the cells are full.</summary>
    private void SeeToCaptives()
    {
        foreach (Id<Unit> captive in Now.Captives().OrderByDescending(Now.StarOf))
        {
            if (hands.DoFirst(Now.Choices(captive).Where(way => way.Refused is null).Select(way => way.Command).Where(way => way is Captives.Convert))) continue;
            if (Now.FreePens() == 0 && Now.IsTrained(captive)) hands.Do(new SellCaptive(captive));
        }
    }

    private void HandOutRelics()
    {
        foreach (Relic relic in Now.Relics().Where(relic => relic.Holder is null))
        {
            Id<Unit>[] without = [.. Now.Company().Where(unit => Now.RelicOf(unit) is null && Now.GainOf(relic, unit) > 0)];
            if (without.Length > 0) hands.Do(new GiveRelic(relic.Id, without.MaxBy(unit => Now.GainOf(relic, unit))));
        }
    }

    private void AnswerSideQuests()
    {
        foreach (SideQuest quest in Now.SideQuests().Where(quest => !quest.IsPromised))
            hands.DoFirst(Now.Choices(quest.Id).Where(way => way.Refused is null).Select(way => way.Command).Where(way => way is not (TurnDown or TakeBack)));
    }

    private void FollowGoals()
    {
        foreach (Goal goal in Now.OpenGoals())
            if (!Now.FollowedGoals().Contains(goal.Key) && !hands.Do(new FollowGoal(goal.Key))) return;
    }

    /// <summary>A building may have gone or a bonus may have ended since they were given their jobs.</summary>
    private void StayWithinManpower()
    {
        foreach (Id<Unit> unit in Now.Company().Reverse())
        {
            if (Now.OverManpower() <= Amount.Zero) return;
            if (Now.SeatOf(unit) is not null) hands.Do(new TakeOffJob(unit));
        }
    }
}
