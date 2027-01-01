using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Game.Battle;

/// <summary>What lies on somebody for a while. Each has a sign of its own beside the bar.</summary>
internal enum Lasting { Weakened, Marked, Strengthened, Poisoned, Braced, Bristled }

/// <summary>How somebody stands in the fight, in shares of all their HP.</summary>
/// <param name="Shield">What the next hit on them is blocked by.</param>
internal readonly record struct Vital(Amount Hp, Amount Most, Amount Shield, bool IsDown)
{
    public float Share => Of(Hp);
    public float Shielded => Of(Shield);
    private float Of(Amount what) => Most.Hundredths == 0 ? 0 : Math.Clamp((float)((double)what.Hundredths / Most.Hundredths), 0, 1);
}

/// <summary>Everybody's HP, shield and what lasts on them, brought up to date by each blow as it is seen. The record says every number; nothing is reckoned here.</summary>
internal sealed class Vitals
{
    private readonly Dictionary<Who, Vital> _all = [];
    private readonly Dictionary<(Who Who, Lasting What), double> _until = [];

    public Vitals(BattleRecord record)
    {
        foreach (Stood one in record.Blows.OfType<Began>().Single().All) _all[one.Who] = new(one.Hp, one.MaxHp, Amount.Zero, IsDown: false);
    }

    public IReadOnlyDictionary<Who, Vital> All => _all;

    /// <param name="seconds">How late it is in the fight.</param>
    public IEnumerable<Lasting> On(Who who, double seconds) => _all[who].IsDown ? [] : _until.Where(one => one.Key.Who == who && one.Value > seconds).Select(one => one.Key.What).Order();

    public void Take(Shown shown)
    {
        if (shown.Part != ShownPart.Lands) return;
        switch (shown.Blow)
        {
            case Acted acted:
                if (acted.Struck.Count > 0) Strike(acted.Struck[shown.Number]);
                if (shown.Number == 0) foreach (Done done in acted.Does.AsEnumerable()) Last(done, acted.At.Milliseconds / 1000.0);
                break;
            case BombThrown bomb when bomb.Struck.Count > 0: Strike(bomb.Struck[shown.Number]); break;
            case Healed healed: Set(healed.Who, healed.HpAfter); break;
            case Ticked ticked: Set(ticked.Who, ticked.HpAfter); break;
            case StruckBack back:
                Set(back.Who, back.HpAfter);
                _until.Remove((back.By, Lasting.Bristled));
                break;
            case Shielded shielded: _all[shielded.Who] = _all[shielded.Who] with { Shield = shielded.Block }; break;
            case Fell fell: _all[fell.Who] = _all[fell.Who] with { Hp = Amount.Zero, Shield = Amount.Zero, IsDown = true }; break;
            case Rose rose: Stand(rose.Who, rose.Hp); break;
            case StoodUp up: Stand(up.Who, up.Hp); break;
        }
    }

    private void Strike(Struck struck)
    {
        // The next hit is blocked, and that was it, however little it was.
        _all[struck.Who] = _all[struck.Who] with { Hp = struck.HpAfter, Shield = Amount.Zero };
        _until.Remove((struck.Who, Lasting.Braced));
    }

    private void Last(Done done, double now)
    {
        (Lasting? what, double until) = done switch
        {
            Weakened one => (Lasting.Weakened, now + one.For.Milliseconds / 1000.0),
            Marked one => (Lasting.Marked, now + one.For.Milliseconds / 1000.0),
            Strengthened one => (Lasting.Strengthened, now + one.For.Milliseconds / 1000.0),
            Poisoned one => (Lasting.Poisoned, now + one.Seconds),
            Braced => (Lasting.Braced, double.MaxValue),
            Bristled => (Lasting.Bristled, double.MaxValue),
            _ => ((Lasting?)null, 0.0),
        };
        if (what is { } there) _until[(done.To, there)] = Math.Max(until, _until.GetValueOrDefault((done.To, there)));
    }

    private void Set(Who who, Amount hp) => _all[who] = _all[who] with { Hp = hp };
    private void Stand(Who who, Amount hp) => _all[who] = _all[who] with { Hp = hp, IsDown = false };
}
