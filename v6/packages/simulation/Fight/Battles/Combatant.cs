using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>Weaker, stronger or marked until a moment.</summary>
internal readonly record struct Lasting(Share Size, Time Until)
{
    public Share At(Time now) => Until > now ? Size : Share.None;
}

/// <summary>Poison or burning in somebody, paid in equal parts at whole seconds.</summary>
internal sealed class Venom(Combatant by, Amount inAll, int seconds)
{
    private int _paid;

    public Combatant By => by;
    public bool IsPaid => _paid == seconds;

    /// <summary>The next part. Together they are all of it, to the last hundredth.</summary>
    public Amount Next()
    {
        Amount before = Until(_paid);
        return Until(++_paid) - before;
    }

    private Amount Until(int paid) => Unrounded.Of(inAll).Times(paid, seconds).ToAmount();
}

/// <summary>Somebody in the middle of a fight, on either side: one move, one clock, and what lies on them just now. It changes all the time, and nobody outside the battle ever sees it.</summary>
internal sealed class Combatant
{
    public required Who Who { get; init; }
    public required Move Move { get; init; }
    /// <summary>What each one struck takes of the hit. A few foes have another than everybody.</summary>
    public required Share OfHit { get; init; }
    /// <summary>What the move's mods do. A move does it to everybody it strikes, a mod to the first only.</summary>
    public required Seq<MovePart> OfMods { get; init; }
    /// <summary>All of both.</summary>
    public Seq<MovePart> OfAll => field ??= [.. Move.Does, .. OfMods];
    public required Amount MaxHp { get; init; }
    public required Amount Hit { get; init; }
    /// <summary>In a second. What they heal and block goes by it.</summary>
    public required Amount Damage { get; init; }
    public required Time Cooldown { get; init; }
    public Share Critical { get; init; }
    public Share Effect { get; init; } = Share.All;

    // One of ours
    public Fighter? Fighter { get; init; }
    public Seq<BattlePart> OfItem { get; init; } = [];
    public bool IsItemSpent { get; set; }
    // A foe
    public Foe? Foe { get; init; }
    public Share Poison { get; init; }
    public Share Takes { get; init; } = Share.All;
    public bool HasRisen { get; set; }

    public Amount Hp { get; set; }
    public bool IsDown { get; set; }
    /// <summary>On their own side's clock.</summary>
    public Time Ready { get; set; }
    public int Uses { get; set; }

    public Amount Block { get; set; }
    /// <summary>Who put it there, if somebody else did.</summary>
    public Combatant? BlockedBy { get; set; }
    public Share Brace { get; set; }
    /// <summary>What is given back to the next who strikes them, of their hit.</summary>
    public Share Spikes { get; set; }
    public Lasting Strength { get; set; }
    public Lasting Weakness { get; set; }
    public Lasting Mark { get; set; }
    public List<Venom> Venoms { get; } = [];

    public Amount Dealt { get; set; }
    public Amount Taken { get; set; }
    public Amount Healed { get; set; }

    public bool IsOurs => Who.Side == Side.Squad;
    public bool IsHurt => Hp < MaxHp;

    /// <summary>A number made larger by the share of HP they have lost: with a size of 90%, by 45% at half their HP.</summary>
    public Unrounded ByLostHp(Unrounded number, Share size) => number + (number * size).Times((MaxHp - Hp).Hundredths, MaxHp.Hundredths);

    /// <summary>Whether they have less of their HP left than another of theirs.</summary>
    public bool IsWorseOffThan(Combatant other) => (Int128)Hp.Hundredths * other.MaxHp.Hundredths < (Int128)other.Hp.Hundredths * MaxHp.Hundredths;
}
