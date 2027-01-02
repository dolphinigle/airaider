using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Fort;
using Misfits.Game.Sound;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Battle;

/// <summary>How somebody in a fight sounds.</summary>
internal sealed record FighterHeard(AttackHeard Attack)
{
    public string? Voice { get; init; }
    /// <summary>What a foe is made of, and under that. Ours say it with their voices.</summary>
    public string? Struck { get; init; }
    public string? Under { get; init; }
    public string? Cry { get; init; }
    public bool IsBoss { get; init; }
}

/// <summary>What is heard of a fight, blow by blow (docs/design/sound.md, "How an attack plays" and "Fights").</summary>
internal sealed class FightSounds(Heard heard, BattleStage stage, IReadOnlyDictionary<Who, FighterHeard> who)
{
    private const float ElementHit = .9f, Body = .8f, Under = .4f, Touches = .7f, Along = .4f, Whole = 180, Lowest = .72f, Highest = 1.25f, FallsLower = .9f, Fuller = 1.3f, HeardInTheAir = .3f;
    private const int MostBodies = 3;
    private const double CriesAtAttack = .3, CriesWhenHurt = .5;
    private static readonly HashSet<string> Magic = ["cast", "breathe"];

    /// <summary>The blow that wins the fight is heard a little fuller.</summary>
    public Acted? Winning { private get; set; }

    /// <summary>One of them is heard as it begins: the boss, or the first (D-1103 points 4116, 4120).</summary>
    public void Open()
    {
        (Who one, FighterHeard sounds) = who.Where(each => each.Key.Side == Side.Foes).OrderBy(each => each.Value.IsBoss ? 0 : 1).ThenBy(each => each.Key.Number).First();
        heard.Play($"cry/{sounds.Cry}", 1, PitchOf(one));
    }

    public void Take(Shown shown)
    {
        switch (shown)
        {
            case { Part: ShownPart.Begins, Blow: Acted { Struck.Count: > 0 } acted } when Random.Shared.NextDouble() < CriesAtAttack: heard.Say(who[acted.By].Voice, "attack"); break;
            case { Part: ShownPart.Leaves, Blow: Acted acted }: Leaves(acted); break;
            case { Part: ShownPart.Leaves, Blow: BombThrown bomb }:
                heard.Play("start/throw", Hearing.Of(Units.Loudness.Normal), PitchOf(bomb.By));
                heard.Play("air/fizz", Hearing.Of(Units.Loudness.Normal));
                break;
            case { Part: ShownPart.Lands }: Lands(shown.Blow, shown.Number); break;
        }
    }

    private void Leaves(Acted acted)
    {
        AttackHeard attack = who[acted.By].Attack;
        float loud = Hearing.Of(attack.Loud);
        heard.Play(attack.Start, loud, PitchOf(acted.By));
        Sheet.Blow? way = stage[acted.By].Marks.Attack?.With(Element.Of(acted.Element?.Name));
        if (IsMagic(acted.By)) heard.Play($"element/{MagicOf(acted)}-cast", loud);
        if (acted.Struck.Count > 0 && way?.Flies is { } flies && !Flyer.IsThere(flies) && Flyer.Slow(flies) > HeardInTheAir && heard.Flying(flies.What) is { } flying)
            heard.Play(flying.Sound ?? $"element/{MagicOf(acted)}-hold", loud * Touches);
    }

    private void Lands(Blow blow, int number)
    {
        switch (blow)
        {
            case Acted { Struck.Count: > 0 } acted:
                if (number == 0) Strikes(acted);
                Reaches(acted.Struck[number], number);
                break;
            case Acted acted: Helps(acted.Does); break;
            case BombThrown bomb:
                if (number == 0) heard.At("bomb");
                if (number < bomb.Struck.Count) Reaches(bomb.Struck[number], number);
                break;
            case ModBroken { IsGone: true }: heard.At("mod-broken"); break;
            // With a blow or from drinking life it goes without a sound of its own.
            case Healed { How: HealedBy.Item or HealedBy.Move }: heard.At("healed"); break;
            case Shielded: heard.At("shielded"); break;
            case Fell fell: Falls(fell.Who); break;
            case Rose or StoodUp: heard.At("healed"); break;
        }
    }

    private void Strikes(Acted acted)
    {
        AttackHeard attack = who[acted.By].Attack;
        float loud = Hearing.Of(attack.Loud) * ForceOf(acted.Struck.Max(one => one.Force)) * (ReferenceEquals(acted, Winning) ? Fuller : 1), pitch = PitchOf(acted.By);
        heard.Play(attack.Blow, loud, pitch);
        BlowSound? about = attack.Blow is null ? null : heard.Blow(attack.Blow);
        string element = Element.Of(acted.Element?.Name).Name;
        if (about is not null && (element != "physical" || IsMagic(acted.By))) heard.Play($"element/{MagicOf(acted)}-{(element == "physical" ? about.Shape switch { "piercing" => "quick", "snapping" => "big", var own => own } : about.Shape)}", loud * ElementHit);
        // Never twice the same: a fist on flesh is flesh once.
        string? body = who[acted.Struck[0].Who].Struck;
        if (about?.HearsTouch == true && attack.Touches is { } touches && !touches.EndsWith($"/{body}", StringComparison.Ordinal)) heard.Play(touches, loud * Touches, pitch);
        foreach (string along in attack.Along) if (element != "fire" || along != "along/fire") heard.Play(along, loud * Along);
        if (acted.IsCritical) heard.At("critical");
        Helps(acted.Does);
    }

    private void Reaches(Struck struck, int number)
    {
        if (struck.Blocked > Amount.Zero) heard.At("blocked");
        else if (number < MostBodies) Sounds(struck.Who, ForceOf(struck.Force), 1);
        if (number == 0 && Random.Shared.NextDouble() < CriesWhenHurt) heard.Say(who[struck.Who].Voice, "hurt");
    }

    private void Sounds(Who of, float loud, float lower)
    {
        if (who[of].Struck is not { } body) return;
        heard.Play($"struck/{body}", loud * Body, PitchOf(of) * lower);
        if (who[of].Under is { } under && under != body) heard.Play($"struck/{under}", loud * Under, PitchOf(of) * lower);
    }

    private void Helps(Seq<Done> does)
    {
        foreach (Type what in does.Select(done => done.GetType()).Distinct()) heard.At(what.Name.ToLowerInvariant());
    }

    private void Falls(Who one)
    {
        if (one.Side == Side.Squad)
        {
            heard.At("merc-falls");
            heard.Say(who[one].Voice, "knocked-out", cutsIn: true);
            return;
        }
        heard.Play($"fall/{who[one].Cry}", 1, PitchOf(one));
        Sounds(one, 1, FallsLower);
        if (who[one].IsBoss) heard.At("boss-falls");
    }

    private bool IsMagic(Who one) => stage[one].Marks.Attack is { } way && Magic.Contains(way.Way);
    private static string MagicOf(Acted acted) => Element.Of(acted.Element?.Name).Name is var element && element == "physical" ? "plain-magic" : element;
    private static float ForceOf(Force force) => force switch { Force.Big => 1, Force.Medium => .85f, _ => .7f };
    /// <summary>Who is bigger is lower.</summary>
    private float PitchOf(Who one) => Math.Clamp(MathF.Pow(Whole / Math.Max(1, stage[one].Tall), .6f), Lowest, Highest);
}
