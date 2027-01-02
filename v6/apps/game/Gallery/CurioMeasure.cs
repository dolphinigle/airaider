using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Playback;
using Misfits.Game.Playback.Checks;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Game.Gallery;

/// <summary>
/// Stands people beside every curio of the game and says where the rule isn't kept (D-1103 point 4756): only a blow touches the thing, and a blow does.
/// <c>--kit=curio-places</c>; what it finds is in the log. Nothing is seen.
/// </summary>
internal static class CurioMeasure
{
    /// <summary>One in so many of all who can be in the company, and so many of them at each curio and way to go about it.</summary>
    private const int OneIn = 12, AtEach = 4, Shown = 12;

    public static Control Of(KitTools kit)
    {
        Reading reading = SomeCompany.Of("quest");
        Fort.Figures figures = new(kit.Tables);
        string[] drawn = [.. reading.Defs<Look>().Select(look => "people/" + figures.DrawnAs(look.Key.Name)).Distinct().Order(StringComparer.Ordinal)];
        Actor[] people = [.. drawn.Where((_, at) => at % OneIn == 0).Select((sheet, at) => new Actor(kit, sheet, at, BattleStage.Centimetre, looksLeft: false, sharpness: .1f))];
        Control nothing = new() { Visible = false };
        Dictionary<string, List<(float By, string What)>> faults = [];
        List<float> stands = [];
        int next = 0, all = 0, blows = 0;
        foreach (Place place in reading.Defs<Place>())
            foreach (Curio one in place.Curios.AsEnumerable())
                foreach (string room in one.Rooms.AsEnumerable())
                {
                    string called = $"{place.Picture}-{one.Key}";
                    CurioPicture curio = new(kit, called, $"{place.Picture}-{room}", one.Is, isPrize: false, sharpness: .1f);
                    foreach (CurioPose pose in one.Skills.Select(skill => skill.Pose).Distinct())
                        for (int each = 0; each < AtEach; each++)
                        {
                            all++;
                            Look(people[next++ % people.Length], curio, pose, $"{called}:{place.Picture}-{room}:{pose.ToString().ToLowerInvariant()}");
                        }
                    nothing.AddChild(curio);
                }
        GD.Print($"curios: {all} looked at, {blows} of them blows; feet from {stands.Min():0} to {stands.Max():0}, one in a hundred before {stands.Order().ElementAt(stands.Count / 100):0}, half before {stands.Order().ElementAt(stands.Count / 2):0}");
        foreach ((string fault, List<(float By, string What)> those) in faults)
        {
            GD.Print($"{fault}: {those.Count}");
            foreach ((float by, string what) in those.OrderByDescending(one => one.By).Take(Shown)) GD.Print($"    {by:0}  {what}");
        }
        foreach (Actor person in people) nothing.AddChild(person);
        return nothing;

        void Look(Actor by, CurioPicture curio, CurioPose pose, string what)
        {
            CheckPlace place = CheckPlace.Of(by, curio, pose);
            float tall = by.Tall * by.Centimetre, edge = curio.EdgeBetween(BattleStage.Floor - tall, BattleStage.Floor);
            what = $"{what}:{by.Drawn["people/".Length..].Replace('/', '~')}";
            stands.Add(place.X);
            if (pose == CurioPose.Attack && by.Marks.Attack is not { IsFromAfar: true })
            {
                blows++;
                Vector2 tip = CheckPlace.StrikesWith(by) + new Vector2(place.X, 0);
                float top = BattleStage.Floor - curio.High;
                if (tip.X < edge - 1) Fault("a blow ends before it", edge - tip.X, what);
                if (tip.Y < top) Fault("a blow goes over it", top - tip.Y, what);
                if (place.X + CheckPlace.BodyOf(by, "attack") - edge is > 1 and var inside) Fault("a body lies on it", inside, what);
            }
            else
                foreach (string doing in new[] { "idle", "talk", "work", "work-b", "celebrate", "sad", "surprised" })
                    if (place.X + by.AheadIn(doing) - edge is > 1 and var over && (doing is not ("work" or "work-b" or "talk") || (doing == "talk" ? pose == CurioPose.Talk : pose is CurioPose.Work or CurioPose.Reach))) Fault($"{doing} lies on it, as they {pose}", over, what);
            if (place.X + by.Leftmost < 0) Fault("they stand out of the picture", -place.X - by.Leftmost, what);
        }

        void Fault(string fault, float by, string what)
        {
            if (!faults.TryGetValue(fault, out List<(float By, string What)>? those)) faults[fault] = those = [];
            those.Add((by, what));
        }
    }
}
