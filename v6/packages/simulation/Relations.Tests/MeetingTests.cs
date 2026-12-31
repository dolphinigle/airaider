using System.Text.Json;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class MeetingTests
{
    private sealed record V5Person(string Gender, string People, string Background, string[] Traits);

    private sealed record V5Week(int Week, int Friends, int Rivals, int Couples, int Engaged, int Met);

    private sealed record V5Play(int Working, int Each, V5Week[] Seen, V5Person[][] Companies);

    private static readonly V5Play V5 = JsonSerializer.Deserialize<V5Play>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-people.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    [Fact]
    public void ASquadMeetsAndWhoeverIsAwayDoesNotMeetAtTheirSeat()
    {
        TestGame game = Company.New(Company.Farm, Company.Kitchen);
        Id<Unit>[] squad = [.. Enumerable.Range(0, 3).Select(_ => game.Comes(Gender.Man))], home = [.. Enumerable.Range(0, 2).Select(_ => game.Comes(Gender.Woman))];
        game.WorkAt(Company.Cook, squad);
        game.WorkAt(Company.Farmer, home);
        game.Do(change =>
        {
            foreach (Id<Unit> unit in squad) change.SetDuty(unit, new(DutyKind.OnQuest));
        });
        int atWork = 0;
        const int Weeks = 300;
        for (int week = 0; week < Weeks; week++)
        {
            game.AreStrangers();
            game.MeetAWeek();
            foreach (Id<Unit> a in squad)
                foreach (Id<Unit> b in squad.Where(b => b.CompareTo(a) > 0)) Assert.Single(game.Now.PairAt(a, b).Meetings, meeting => meeting.At == MetAt.Quest);
            Assert.DoesNotContain(game.Now.Of(RelationState.Pairs.Table), row => row.Value.Meetings.Any(meeting => meeting.At == MetAt.Building) && row.Key.First != home[0]);
            atWork += game.Now.PairAt(home[0], home[1]).Meetings.Count(meeting => meeting.At == MetAt.Building && meeting.Building == Company.Farm);
        }
        Assert.InRange(atWork, Weeks * 0.27, Weeks * 0.4);
    }

    [Fact]
    public void AMeetingThatMakesFriendsIsNamed()
    {
        TestGame game = Company.New();
        (Id<Unit> a, Id<Unit> b) = (game.Comes(Gender.Man), game.Comes(Gender.Man));
        while (true)
        {
            game.AreStrangers();
            game.Think(a, b, 15);
            Seq<Fact> told = game.MeetAWeek();
            if (game.Now.PairAt(a, b).Status != Status.Friends) continue;
            StatusChanged changed = Assert.Single(told.OfType<StatusChanged>());
            Assert.Equal((a, b, Status.None, Status.Friends, MetAt.Fort, true), (changed.A, changed.B, changed.From, changed.To, changed.By!.At, changed.By.WasGood));
            break;
        }
        Assert.True(game.Now.HasFriendAmong(a, [b]));
    }

    [Fact]
    public void AWeekBesideAFriendOrARivalIsFelt()
    {
        TestGame game = Company.New(Company.Farm);
        (Id<Unit> a, Id<Unit> b, Id<Unit> c) = (game.Comes(Gender.Man), game.Comes(Gender.Man), game.Comes(Gender.Man));
        game.WorkAt(Company.Farmer, a, b, c);
        game.Think(a, b, 100);
        game.Think(a, c, -100);
        game.Do(RelationsModule.PeopleMeet);
        Assert.Equal((true, true), (game.Feels(a, "with-a-friend"), game.Feels(a, "beside-a-rival")));
        Assert.Equal((true, false), (game.Feels(b, "with-a-friend"), game.Feels(b, "beside-a-rival")));
        // And what they get done: 1% more beside a friend, 3% beside a rival.
        Assert.Equal((Share.Percent(4), Share.Percent(1), Share.Percent(3)), (More(a, Company.Farm), More(b, Company.Farm), More(c, Company.Farm)));
        Assert.Equal(Share.None, More(b, Company.Kitchen));

        Share More(Id<Unit> unit, Key<BuildingKind> building) => game.Now.WorkIn(unit, building, new("nature")).Why.Where(why => why.Why.Key.StartsWith("relations/", StringComparison.Ordinal)).Aggregate(Share.None, (sum, why) => sum + why.Share);
    }

    [Fact]
    public void FriendsRivalsAndCouplesAreAsCommonAsInV5()
    {
        TestGame model = Company.New(Company.Farm, Company.Kitchen, Company.Smithy);
        Seat[] seats = [Company.Farmer, Company.Cook, new(Company.Smithy, "smith"), Company.Laborer];
        Dictionary<int, V5Week> ours = V5.Seen.ToDictionary(seen => seen.Week, seen => new V5Week(seen.Week, 0, 0, 0, 0, 0));
        Parallel.ForEach(V5.Companies.Index(), new() { MaxDegreeOfParallelism = 2 }, company =>
        {
            TestGame game = model.Copy();
            // Each company throws its own dice, since its people have numbers of their own.
            game.Do(change =>
            {
                for (int number = 0; number < company.Index * 100; number++) change.NewId<Unit>();
            });
            Id<Unit>[] people = [.. company.Item.Select(person => game.Comes(Enum.Parse<Gender>(person.Gender, ignoreCase: true), person.Traits))];
            foreach ((int number, V5Person person) in company.Item.Index())
            {
                game.Becomes(people[number], who => who with { People = new(person.People), Background = new(person.Background) });
                if (number < V5.Working) game.WorkAt(seats[number / V5.Each], people[number]);
            }
            for (int week = 1; week <= V5.Seen[^1].Week; week++)
            {
                foreach (WeddingDue due in game.Do(RelationsModule.PeopleMeet).OfType<WeddingDue>()) game.Do(change => change.Marry(due.A, due.B));
                if (ours.ContainsKey(week)) lock (ours) ours[week] = Counted(ours[week], [.. game.Now.Of(RelationState.Pairs.Table).Values]);
                game.Do(CalendarModule.WeekTurns);
            }
        });
        foreach (V5Week theirs in V5.Seen)
        {
            V5Week seen = ours[theirs.Week];
            string both = $"Ours: {string.Join(", ", ours.Values)}\nv5's: {string.Join<V5Week>(", ", V5.Seen)}";
            Assert.True(IsNear(seen.Met, theirs.Met, 0.05) && IsNear(seen.Friends, theirs.Friends, 0.15) && IsNear(seen.Rivals, theirs.Rivals, 0.2) && Math.Abs(seen.Couples - theirs.Couples) <= 8 + theirs.Couples * 0.2, both);
        }

        static bool IsNear(int ours, int theirs, double within) => Math.Abs(ours - theirs) <= theirs * within;
    }

    private static V5Week Counted(V5Week so, Pair[] pairs) => so with
    {
        Friends = so.Friends + pairs.Count(pair => !pair.IsCouple && pair.Status > Status.None),
        Rivals = so.Rivals + pairs.Count(pair => pair.AreHostile),
        Couples = so.Couples + pairs.Count(pair => pair.IsCouple),
        Engaged = so.Engaged + pairs.Count(pair => pair.Romance is { Stage: RomanceStage.Engaged or RomanceStage.Married }),
        Met = so.Met + pairs.Sum(pair => pair.Meetings.Count),
    };
}
