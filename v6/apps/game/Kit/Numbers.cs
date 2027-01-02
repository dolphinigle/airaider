using System.Globalization;
using Misfits.Core;

namespace Misfits.Game.Kit;

/// <summary>The one function of all screens that writes a number (Views.md, "Rules for every screen").</summary>
public static class Numbers
{
    private const long Whole = 100;

    /// <summary>9.2 reads 9, and an amount that would round to 0 reads &lt;1 (point 3744). The details show the exact one.</summary>
    public static string Rounded(Amount amount)
    {
        long whole = Rounding.Divide(amount.Hundredths, Whole);
        if (whole != 0 || amount == Amount.Zero) return InDigits(whole);
        return amount > Amount.Zero ? "<1" : "−<1";
    }

    /// <summary>As a fight writes it: what would round to 0 reads 0 there (D-1103 point 4755).</summary>
    public static string InFight(Amount amount) => InDigits(Rounding.Divide(amount.Hundredths, Whole));

    /// <summary>The hit points of somebody in a fight: as long as they stand, at least 1.</summary>
    public static string HpInFight(Amount hp) => hp > Amount.Zero && hp < Amount.Of(1) ? "1" : InFight(hp);

    /// <summary>With one place behind the point, where halves count: 9.2.</summary>
    public static string Fine(Amount amount) => WithMinus(((decimal)amount.Hundredths / Whole).ToString("#,0.#", CultureInfo.InvariantCulture));

    public static string Exact(Amount amount) => WithMinus(((decimal)amount.Hundredths / Whole).ToString("#,0.##", CultureInfo.InvariantCulture));

    /// <summary>For a place too small for five digits: from ten thousand on in thousands, never more than there is. 20,950 reads 20k.</summary>
    public static string Short(Amount amount) => amount >= Amount.Of(10_000) ? InDigits(amount.Hundredths / Whole / 1000) + "k" : Rounded(amount);

    /// <summary>With its plus or minus.</summary>
    public static string Change(Amount amount) => amount > Amount.Zero ? "+" + Rounded(amount) : Rounded(amount);

    /// <summary>What a bonus adds: +90%.</summary>
    public static string Percent(Share share) => WithMinus(((decimal)share.Parts / Share.Whole * 100).ToString("+#,0;-#,0;0", CultureInfo.InvariantCulture)) + "%";

    /// <summary>A part of something, small ones too: 0.6%.</summary>
    public static string PartOf(Share share) => ((decimal)share.Parts / Share.Whole * 100).ToString("#,0.#", CultureInfo.InvariantCulture) + "%";

    /// <summary>How often something counts: ×1.8.</summary>
    public static string Times(Share share) => "×" + ((decimal)share.Parts / Share.Whole).ToString("0.0", CultureInfo.InvariantCulture);

    private static string InDigits(long whole) => WithMinus(whole.ToString("#,0", CultureInfo.InvariantCulture));

    // The sign as wide as the plus, not the short hyphen.
    private static string WithMinus(string number) => number.Replace('-', '−');
}
