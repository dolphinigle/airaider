using Godot;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Fort;
using Misfits.Game.Goals;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Asked;

/// <summary>Where a popup leads beside the next one.</summary>
/// <param name="Asks">What is known of a thing now.</param>
internal sealed record TopicWays(Func<Topic, TopicView> Asks, Action<Id<Unit>> Person, Action<Key<Good>> Good, Action<Key<BuildingKind>> Inside, Action<Units.Standing> Spirits, Func<Key<Need>, (Key<BuildingKind> Building, Units.Standing Whose)> ServedBy, Func<Key<UpgradeKind>, UpgradeKind> Upgrade, Func<Key<Epithet>, Epithet> Epithet, Action<Goes> Go);

/// <summary>The popup of anything that can be asked about (popups.md): its facts at the left, at the right who has it. What is pressed in it opens in its place.</summary>
internal static partial class TopicPopups
{
    private const int Wide = 1340, WideBuilding = 1748, Around = 168, Gap = 28, Faces = 5, FaceRows = 4, High = 62, Low = 56, ManyRows = 9;

    private static readonly Key<BuildingKind> Embassy = new("embassy");

    public static ThingPopup Open(KitTools kit, OpenThings open, TopicWays ways, Topic topic) => new Asked(kit, open, ways).Open(topic);

    /// <summary>One popup and all that is opened in its place.</summary>
    private sealed class Asked(KitTools kit, OpenThings open, TopicWays ways)
    {
        private ThingPopup? _popup;

        public ThingPopup Open(Topic topic) => _popup = ThingPopup.Open(kit, open, Of(topic));

        private PopupOf Of(Topic one)
        {
            TopicView view = ways.Asks(one);
            Key<BuildingKind>? building = one switch { Topic.OfBuilding of => of.Building, Topic.OfNeed of => ways.ServedBy(of.Need).Building, Topic.OfUpgrade of => ways.Upgrade(of.Upgrade).Building, Topic.OfBattleItem => new("arsenal"), _ => null };
            int? tier = building is { } whose ? ways.Asks(new Topic.OfBuilding(whose)).Tier : null;
            return new(TopicSigns.Carved(one, building, tier), view.Name, view.Kind)
            {
                Wide = one is Topic.OfBuilding ? WideBuilding : Wide,
                Tier = view.Tier,
                Flavor = view.Flavor,
                IsExplained = one is Topic.OfOwnBonus,
                Picture = () => PictureOf(one, view),
                Beside = one switch
                {
                    Topic.OfBuilding or Topic.OfNeed or Topic.OfUpgrade or Topic.OfFoeMod or Topic.OfBattleItem or Topic.OfFaction or Topic.OfCondition or Topic.OfOwnBonus => null,
                    Topic.OfRelic => () => new StarRow(view.Star!.Value) { CustomMinimumSize = new(180, 34), SizeFlagsVertical = Control.SizeFlags.ShrinkCenter, IsCentred = true },
                    _ => () => HowMany(kit, view.Have ?? view.Who.Count, view.Have is null ? "things/in-the-company" : "things/in-the-inventory"),
                },
                Cards = () => [Body(view)],
                ToPage = one switch
                {
                    Topic.OfBuilding of when view.Tier is not null => (Line.Of("things/open-building", ("building", view.Name)), () => ways.Inside(of.Building)),
                    Topic.OfUpgrade when building is { } at && tier is not null => (Line.Of("things/to-the-building"), () => ways.Inside(at)),
                    Topic.OfFaction when ways.Asks(new Topic.OfBuilding(Embassy)).Tier is not null => (Line.Of("things/open-building", ("building", ways.Asks(new Topic.OfBuilding(Embassy)).Name)), () => ways.Inside(Embassy)),
                    Topic.OfRelic => (Line.Of("things/to-relics"), () => ways.Go(Goes.Relics)),
                    Topic.OfItem => (Line.Of("things/to-inventory"), () => ways.Go(Goes.Inventory)),
                    Topic.OfNeed of => ways.ServedBy(of.Need).Whose is var served && served == Units.Standing.Merc ? (Line.Of("things/to-morale"), () => ways.Spirits(served)) : (Line.Of("things/to-terror"), () => ways.Spirits(served)),
                    _ => null,
                },
            };
        }

        private Control PictureOf(Topic one, TopicView view) => one switch
        {
            Topic.OfEpithet of => new FramedSign(kit, AchievementSigns.Of(ways.Epithet(of.Epithet)), isGrey: false),
            Topic.OfRelic relic => new PictureBox(kit, "relics/" + relic.Thing),
            // A toggle looks like the good it uses, as on its building's page.
            Topic.OfUpgrade of when ways.Upgrade(of.Upgrade).Good is { } good => new FramedSign(kit, "goods/" + good, isGrey: false),
            Topic.OfUpgrade of => new FramedSign(kit, Signs.Of(ways.Upgrade(of.Upgrade).Building), isGrey: false),
            _ => new FramedSign(kit, TopicSigns.Of(one, view.Facts.Any(fact => fact.Feel == Feel.Good)), view is { Topic: Topic.OfBuilding, Tier: null }),
        };

        private Control Body(TopicView view)
        {
            float whole = (view.Topic is Topic.OfBuilding ? WideBuilding : Wide) - Around, faces = Faces * HolderFace.Whole.X;
            Control body = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
            if (view.Topic is Topic.OfBuilding && view.Facts.Count > ManyRows)
            {
                // A long list stands in two columns, so that it ends on the screen.
                float third = (whole - 2 * Gap) / 3;
                int half = (view.Facts.Count + 1) / 2;
                float one = Column(body, view.Facts.Take(half).ToSeq(), 0, third), two = Column(body, view.Facts.Skip(half).ToSeq(), third + Gap, third), rest = Column(body, view.More, 2 * (third + Gap), third);
                rest = People(body, view.Who, 2 * (third + Gap), rest + 8, Faces);
                body.CustomMinimumSize = new(whole, Math.Max(Math.Max(one, two), rest));
                return body;
            }
            bool hasRight = view.Who.Count + view.More.Count > 0;
            // A building's second column needs as much room as its first; everywhere else the faces take what they need.
            float right = view.More.Count > 0 ? (whole - Gap) / 2 : faces, left = hasRight && view.Facts.Count > 0 ? whole - Gap - right : whole;
            float down = Column(body, view.Facts, 0, left), x = view.Facts.Count > 0 ? left + Gap : 0;
            float beside = Column(body, view.More, x, right);
            if (view.Who.Count > 0) beside = People(body, view.Who, x, beside > 0 ? beside + 8 : 0, (int)(right / HolderFace.Whole.X));
            body.CustomMinimumSize = new(whole, Math.Max(down, beside));
            return body;
        }

        private float Column(Control on, Seq<FactView> facts, float x, float wide)
        {
            float high = facts.Count > ManyRows ? Low : High, y = 0;
            foreach (FactView fact in facts)
            {
                Action? opens = fact.Is is { } next ? () => _popup!.Show(Of(next)) : fact.Good is { } good ? () => ways.Good(good) : null;
                on.AddChild(new FactRow(kit, fact, new(wide, high), opens) { Position = new(x, y) });
                y += high + 6;
            }
            return y;
        }

        private float People(Control on, Seq<HolderView> who, float x, float y, int inARow)
        {
            int most = inARow * FaceRows, shown = who.Count > most ? most - 1 : who.Count;
            foreach ((int at, HolderView one) in who.Take(shown).Index()) on.AddChild(new HolderFace(kit, one, () => ways.Person(one.Who.Unit)) { Position = new(x + at % inARow * HolderFace.Whole.X, y + at / inARow * HolderFace.Whole.Y) });
            if (shown < who.Count)
                on.AddChild(new Words(Numbers.Change(Amount.Of(who.Count - shown)), TextSize.Heading, Weight.Heavy)
                {
                    Position = new(x + shown % inARow * HolderFace.Whole.X, y + shown / inARow * HolderFace.Whole.Y + 20),
                    Size = new(HolderFace.Whole.X, 44),
                    Align = HorizontalAlignment.Center,
                });
            return y + ((Math.Min(who.Count, most) + inARow - 1) / inARow * HolderFace.Whole.Y);
        }
    }

    private static VBoxContainer HowMany(KitTools kit, int many, string where)
    {
        VBoxContainer both = new() { SizeFlagsVertical = Control.SizeFlags.ShrinkCenter };
        both.AddThemeConstantOverride("separation", 0);
        both.AddChild(new Words($"{many}", TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center });
        both.AddChild(new Words(kit, Line.Of(where), TextSize.Plain) { Align = HorizontalAlignment.Center });
        return both;
    }

    private sealed partial class FramedSign : Control
    {
        public FramedSign(KitTools kit, string sign, bool isGrey)
        {
            SizeFlagsVertical = SizeFlags.ShrinkCenter;
            Icon icon = new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, IsGrey = isGrey };
            AddChild(icon);
            Resized += () => (icon.Position, icon.Size) = (new(10, 10), Size - new Vector2(20, 20));
        }

        public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Low);
    }
}
