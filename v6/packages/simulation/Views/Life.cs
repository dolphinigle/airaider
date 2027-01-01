using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Training;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What somebody is seen doing in a room.</summary>
public enum Doing
{
    Works,
    /// <summary>Strikes a blow, and gets ready for the next: in the arena, on guard, at a lesson.</summary>
    Fights,
    Waits,
    Rests,
    /// <summary>Has a good time.</summary>
    Relaxes,
    /// <summary>A thrall at a lesson: now this, now that.</summary>
    IsDrilled,
}

/// <summary>Somebody in a room, at one of its places. Their number tells the picture whose rhythm it is.</summary>
/// <param name="Behind">They have no place of their own: they stand right behind this thrall.</param>
public sealed record ResidentView(Id<Unit> Unit, Standing Standing, Key<Look> Look, Doing Doing, HeardView Heard, Id<Unit>? Behind = null);

/// <summary>What somebody sounds like at work and at leisure, by the names of the sound table. None: silence.</summary>
/// <param name="Beside">What sounds beside the work: a fire, a bell.</param>
public sealed record HeardView(string? Work, Loudness Loud, string? Beside, string? Leisure);

/// <summary>
/// Who stands in which room (docs/design/place-art.md, "Who stands in a room"). It is looks only and no rule asks for it. The same week always gives the
/// same picture; what changes within it (a break, a walk) is the picture's own doing.
/// </summary>
public static class Life
{
    public const int PlacesInARoom = 5;
    private const int Guards = 2, AtALesson = 4, OnLoan = 2, ForSale = 2, InBeds = 4, Guests = 2, Patients = 2;

    private static readonly Key<BuildingKind> Gate = new("gate"), Dormitory = new("dormitory"), Prison = new("prison"), Infirmary = new("infirmary"), Contracts = new("contracts-office"), School = new("broker-s-hall"),
        ThrallMess = new("thrall-mess"), Pit = new("training-pit"), HolidayRoom = new("holiday-room");
    private static readonly Seq<Key<BuildingKind>> GuardsComeFrom = [new("pillory-hall"), new("watchtower")], WithWeapons = [new("colosseum"), new("tournament-grounds"), .. GuardsComeFrom];

    private static readonly Derived<TheGame, Seq<(Spot Where, Seq<ResidentView> People)>> Now = new("who stands where", (reading, _) => new Filling(reading).All());

    /// <summary>At most five in each room. Whoever is away, or finds no place, isn't seen.</summary>
    public static Seq<ResidentView> InRoom(this Reading reading, Spot where) => reading.Get(Now).FirstOrDefault(room => room.Where == where).People ?? [];

    /// <summary>Who comes by when they stop working for a moment: mercs where it is pleasant, thralls to the others.</summary>
    public static Seq<Standing> WhoComesBy(this Reading reading, Key<BuildingKind> building)
    {
        List<Standing> who = [];
        if (building != Gate && reading.Def(building).Group is BuildingGroup.Morale or BuildingGroup.Prestige) who.Add(Standing.Merc);
        if (IsFor(reading, building, Standing.Thrall)) who.Add(Standing.Thrall);
        return who.ToSeq();
    }

    private static bool IsFor(Reading reading, Key<BuildingKind> building, Standing whose) =>
        building == (whose == Standing.Thrall ? Prison : Dormitory) || reading.NeedsOf(whose).Any(need => reading.BuildingFor(need.Key) == building);

    private sealed class Filling(Reading reading)
    {
        private readonly SortedDictionary<Spot, List<ResidentView>> _rooms = [];
        private readonly HashSet<Id<Unit>> _placed = [];
        private readonly int _week = reading.Week();

        public Seq<(Spot, Seq<ResidentView>)> All()
        {
            // They are idle too: placed first, nobody takes them for the gate.
            foreach (Guest guest in reading.OnVacation()) Put(HolidayRoom, guest.Unit, Doing.Relaxes, PlacesInARoom);
            Lessons();
            GuardTheGate();
            Seq<(Key<BuildingKind> Building, Id<Unit> Unit)> spare = Workers();
            foreach (Id<Unit> patient in reading.Company().Where(reading.IsPatient)) Put(Infirmary, patient, Doing.Rests, Patients);
            foreach (Id<Unit> lent in reading.Mercs().Where(unit => reading.WhyAway(unit) == DutyKind.OnLoan)) Put(Contracts, lent, Doing.Waits, OnLoan);
            foreach (Standing standing in new[] { Standing.Merc, Standing.Thrall }) OffDuty(standing);
            foreach (Id<Unit> trained in reading.Captives().Where(reading.IsTrained)) Put(School, trained, Doing.Waits, ForSale);
            foreach (Id<Unit> captive in reading.Captives()) Put(Prison, captive, Doing.Rests, InBeds);
            // The Prison is full of thralls by now: whoever has no post of their own any more stands behind one of them.
            foreach ((_, Id<Unit> unit) in spare) BehindAThrall(unit);
            return _rooms.Select(room => (room.Key, room.Value.ToSeq())).ToSeq();
        }

        private void Lessons()
        {
            foreach (Lesson lesson in reading.AllLessons().Where(reading.RunsThisWeek))
            {
                bool isPit = lesson.Building == Pit;
                Put(lesson.Building, lesson.Teacher, isPit ? Doing.Works : Doing.Fights, AtALesson);
                Put(lesson.Building, lesson.Pupil, isPit ? Doing.IsDrilled : Doing.Fights, AtALesson);
            }
        }

        /// <summary>Two of the overseers, others each week. They aren't at their own post meanwhile. Too few of them, and mercs with nothing to do help out.</summary>
        private void GuardTheGate()
        {
            foreach (Id<Unit> guard in GuardsComeFrom.SelectMany(reading.Workers).Where(IsHome).OrderBy(Luck)) Put(Gate, guard, Doing.Waits, Guards);
            foreach (Id<Unit> guard in Idle(Standing.Merc)) Put(Gate, guard, Doing.Waits, Guards);
        }

        /// <returns>Those who found no post in their building.</returns>
        private Seq<(Key<BuildingKind>, Id<Unit>)> Workers()
        {
            List<(Key<BuildingKind>, Id<Unit>)> spare = [];
            foreach (Building building in reading.Buildings())
                foreach (Id<Unit> unit in reading.Workers(building.Kind).Where(IsHome))
                    if (!Put(building.Kind, unit, WithWeapons.Contains(building.Kind) ? Doing.Fights : Doing.Works, PlacesInARoom) && !_placed.Contains(unit)) spare.Add((building.Kind, unit));
            return spare.ToSeq();
        }

        /// <summary>Each goes to one of the rooms for people like them; if it is full, to the next.</summary>
        private void OffDuty(Standing whose)
        {
            Seq<Key<BuildingKind>> rooms = reading.Buildings().Select(building => building.Kind).Where(kind => IsFor(reading, kind, whose)).ToSeq();
            foreach (Id<Unit> unit in Idle(whose))
                for (int turn = 0; turn < rooms.Count; turn++)
                {
                    Key<BuildingKind> room = rooms[(Luck(unit) + turn) % rooms.Count];
                    bool isBed = room == Dormitory || room == Prison;
                    if (Put(room, unit, isBed ? Doing.Rests : whose == Standing.Merc || room == ThrallMess ? Doing.Relaxes : Doing.Waits, isBed ? InBeds : Guests)) break;
                }
        }

        private void BehindAThrall(Id<Unit> unit)
        {
            foreach ((_, List<ResidentView> people) in _rooms.OrderBy(room => (Luck(unit) + room.Key.Column + room.Key.Floor * PlacesInARoom) & 15))
            {
                if (people.Find(one => one.Standing == Standing.Thrall && !IsBusy(one.Doing) && !people.Exists(other => other.Behind == one.Unit)) is not { } thrall) continue;
                people.Add(Seen(unit, Doing.Works, thrall.Unit));
                _placed.Add(unit);
                return;
            }
        }

        private Seq<Id<Unit>> Idle(Standing whose) => (whose == Standing.Merc ? reading.Mercs() : reading.Thralls()).Where(unit => reading.IsIdle(unit) && !_placed.Contains(unit)).OrderBy(Luck).ToSeq();

        private bool IsHome(Id<Unit> unit) => !reading.IsAway(unit) && !_placed.Contains(unit);

        /// <summary>A number that is another for everybody and every week, and always the same for the two.</summary>
        private int Luck(Id<Unit> unit)
        {
            unchecked
            {
                uint mixed = (uint)unit.Number * 2654435761u ^ (uint)_week * 40503u;
                return (int)((mixed ^ mixed >> 15) & 0xFFFF);
            }
        }

        /// <param name="most">So many of their kind a room takes; the rest of its five places are for the others.</param>
        private bool Put(Key<BuildingKind> building, Id<Unit> unit, Doing doing, int most)
        {
            if (_placed.Contains(unit)) return false;
            foreach (Spot where in reading.RoomsOf(building))
            {
                if (!_rooms.TryGetValue(where, out List<ResidentView>? people)) _rooms[where] = people = [];
                if (people.Count >= PlacesInARoom || people.Count(one => IsLike(one.Doing, doing)) >= most) continue;
                people.Add(Seen(unit, doing));
                _placed.Add(unit);
                return true;
            }
            return false;
        }

        private ResidentView Seen(Id<Unit> unit, Doing doing, Id<Unit>? behind = null)
        {
            LookSounds sounds = reading.SoundsOf(unit);
            return new(unit, reading.Unit(unit).Standing, reading.Unit(unit).Look, doing, new(Of(sounds.Work), sounds.WorkLoud, Of(sounds.WorkBeside), Of(sounds.Leisure)), behind);

            string? Of(Key<FigureSound>? sound) => sound is { } heard ? reading.Def(heard).Sound : null;
        }

        private static bool IsLike(Doing one, Doing other) => IsBusy(one) == IsBusy(other);
        private static bool IsBusy(Doing doing) => doing is Doing.Works or Doing.Fights or Doing.IsDrilled;
    }
}
