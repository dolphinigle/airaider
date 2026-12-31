using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Diagnostics;
using Xunit;

namespace Misfits.Analyzers.Tests;

public sealed class ForbiddenInRulesTests
{
    [Theory]
    [InlineData("MF1001", "double x = 1;")]
    [InlineData("MF1001", "var x = 0.5;")]
    [InlineData("MF1001", "decimal x = 1;")]
    [InlineData("MF1001", "var x = System.Math.Sqrt(4);")]
    [InlineData("MF1001", "var x = System.TimeSpan.FromDays(1).TotalDays;")]
    [InlineData("MF1002", "var x = System.DateTime.Now;")]
    [InlineData("MF1002", "var x = System.Diagnostics.Stopwatch.GetTimestamp();")]
    [InlineData("MF1002", "var x = new System.Random(1);")]
    [InlineData("MF1002", "System.IO.File.Delete(\"a\");")]
    [InlineData("MF1002", "var x = new System.Threading.Lock();")]
    [InlineData("MF1003", "foreach (var x in new Dictionary<int, int>()) { }")]
    [InlineData("MF1003", "var x = new Dictionary<int, int>().Values.ToList();")]
    [InlineData("MF1003", "var x = new HashSet<int>().Select(y => y).First();")]
    [InlineData("MF1003", "int[] x = [.. new HashSet<int>()];")]
    [InlineData("MF1003", "var x = string.Join(',', new HashSet<int>());")]
    [InlineData("MF1003", "foreach (var x in new[] { 1 }.ToLookup(y => y)) { }")]
    public async Task IsRefused(string rule, string line) => Assert.Contains(rule, await Look(line));

    [Theory]
    [InlineData("var x = new Dictionary<int, int> { [1] = 2 }[1];")]
    [InlineData("var x = new HashSet<int>().Contains(1);")]
    [InlineData("foreach (var x in new SortedDictionary<int, int>()) { }")]
    [InlineData("foreach (var x in new[] { 1 }.ToLookup(y => y)[1]) { }")]
    [InlineData("long x = 5 / 2;")]
    [InlineData("var x = new[] { 3, 1 }.Order().ToArray();")]
    public async Task IsAllowed(string line) => Assert.Empty(await Look(line));

    [Fact]
    public async Task OutsideTheRulesNothingIsForbidden() => Assert.Empty(await Look("double x = 0.5; var y = System.DateTime.Now;", isSimulation: false));

    private static async Task<ImmutableArray<string>> Look(string line, bool isSimulation = true)
    {
        string code = $"using System.Collections.Generic; using System.Linq; class C {{ void M() {{ {line} }} }}";
        IEnumerable<MetadataReference> all = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!).Split(Path.PathSeparator).Select(p => MetadataReference.CreateFromFile(p));
        CSharpCompilation compiled = CSharpCompilation.Create("tried", [CSharpSyntaxTree.ParseText(code)], all, new(OutputKind.DynamicallyLinkedLibrary));
        Assert.DoesNotContain(compiled.GetDiagnostics(), d => d.Severity == DiagnosticSeverity.Error);
        CompilationWithAnalyzers looked = compiled.WithAnalyzers([new ForbiddenInRules()], new AnalyzerOptions([], new Options(isSimulation)));
        return [.. (await looked.GetAnalyzerDiagnosticsAsync()).Select(d => d.Id).Distinct()];
    }

    private sealed class Options(bool isSimulation) : AnalyzerConfigOptionsProvider
    {
        public override AnalyzerConfigOptions GlobalOptions { get; } = new One(isSimulation);
        public override AnalyzerConfigOptions GetOptions(SyntaxTree tree) => GlobalOptions;
        public override AnalyzerConfigOptions GetOptions(AdditionalText file) => GlobalOptions;
    }

    private sealed class One(bool isSimulation) : AnalyzerConfigOptions
    {
        public override bool TryGetValue(string key, out string value)
        {
            value = isSimulation ? "true" : "";
            return key == "build_property.IsSimulation";
        }
    }
}
