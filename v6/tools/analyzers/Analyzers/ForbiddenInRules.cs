using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;
using Microsoft.CodeAnalysis.Operations;

namespace Misfits.Analyzers;

/// <summary>What the rules of the game must never use, or two computers would play two different games.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class ForbiddenInRules : DiagnosticAnalyzer
{
    private static readonly DiagnosticDescriptor NoDecimals = Rule("MF1001", "The rules count in whole numbers: '{0}' is a decimal");
    private static readonly DiagnosticDescriptor NoOutside = Rule("MF1002", "The rules know no clock, file, network, thread or foreign dice: '{0}'");
    private static readonly DiagnosticDescriptor NoHashOrder = Rule("MF1003", "'{0}' is a hash table: its order differs from one start to the next. Go through a sorted one");

    // A namespace forbids all that lies in it; a type forbids itself and its members.
    private static readonly string[] Outside =
    [
        "System.IO", "System.Net", "System.Threading", "System.Diagnostics", "System.Timers", "System.Security.Cryptography", "Godot",
        "System.DateTime", "System.DateTimeOffset", "System.DateOnly", "System.TimeOnly", "System.TimeProvider", "System.Random", "System.Guid",
        "System.Environment", "System.Console", "System.AppDomain", "System.HashCode", "System.GC",
    ];
    // Attributes for the compiler and the one call that keeps a count safe between threads.
    private static readonly string[] Allowed = ["System.Diagnostics.CodeAnalysis", "System.Diagnostics.UnreachableException", "System.Threading.Interlocked"];
    private static readonly string[] HashTables =
    [
        "System.Collections.Generic.Dictionary`2", "System.Collections.Generic.HashSet`1", "System.Collections.Immutable.ImmutableDictionary`2",
        "System.Collections.Immutable.ImmutableHashSet`1", "System.Collections.Frozen.FrozenDictionary`2", "System.Collections.Frozen.FrozenSet`1",
        "System.Collections.Hashtable", "System.Linq.ILookup`2", "System.Linq.Lookup`2",
    ];

    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics => [NoDecimals, NoOutside, NoHashOrder];

    public override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterCompilationStartAction(start =>
        {
            start.Options.AnalyzerConfigOptionsProvider.GlobalOptions.TryGetValue("build_property.IsSimulation", out string? on);
            if (on != "true") return;
            start.RegisterSyntaxNodeAction(LookAtKeyword, SyntaxKind.PredefinedType);
            start.RegisterSyntaxNodeAction(LookAtNumber, SyntaxKind.NumericLiteralExpression);
            start.RegisterSyntaxNodeAction(LookAtName, SyntaxKind.IdentifierName, SyntaxKind.GenericName);
            start.RegisterOperationAction(LookAtLoop, OperationKind.Loop);
            start.RegisterOperationAction(LookAtConversion, OperationKind.Conversion);
            start.RegisterOperationAction(LookAtSpread, OperationKind.Spread);
        });
    }

    private static DiagnosticDescriptor Rule(string id, string says) => new(id, says, says, "Misfits", DiagnosticSeverity.Warning, isEnabledByDefault: true);

    private static void LookAtKeyword(SyntaxNodeAnalysisContext at)
    {
        SyntaxKind kind = ((PredefinedTypeSyntax)at.Node).Keyword.Kind();
        if (kind is SyntaxKind.DoubleKeyword or SyntaxKind.FloatKeyword or SyntaxKind.DecimalKeyword) Report(at, NoDecimals, at.Node.ToString());
    }

    private static void LookAtNumber(SyntaxNodeAnalysisContext at)
    {
        if (((LiteralExpressionSyntax)at.Node).Token.Value is double or float or decimal) Report(at, NoDecimals, at.Node.ToString());
    }

    private static void LookAtName(SyntaxNodeAnalysisContext at)
    {
        if (at.Node.Parent is NameColonSyntax or NameEqualsSyntax) return;
        ISymbol? symbol = at.SemanticModel.GetSymbolInfo(at.Node, at.CancellationToken).Symbol;
        ITypeSymbol? type = symbol as ITypeSymbol ?? symbol?.ContainingType;
        if (type is null) return;
        if (IsDecimal(type) || symbol is IMethodSymbol { ReturnType: var back } && IsDecimal(back) || symbol is IPropertySymbol { Type: var its } && IsDecimal(its))
            Report(at, NoDecimals, at.Node.ToString());
        string name = NameOf(type);
        if (Outside.Any(o => Lies(name, o)) && !Allowed.Any(a => Lies(name, a))) Report(at, NoOutside, name);
    }

    private static void LookAtLoop(OperationAnalysisContext at)
    {
        if (at.Operation is IForEachLoopOperation loop) Check(at, WithoutConversion(loop.Collection));
    }

    // LINQ and constructors take a hash table as a plain sequence: that is where its order gets out.
    private static void LookAtConversion(OperationAnalysisContext at)
    {
        var turned = (IConversionOperation)at.Operation;
        if (turned.Parent is IForEachLoopOperation or ISpreadOperation || turned.Type is null || !IsSequence(turned.Type)) return;
        Check(at, WithoutConversion(turned.Operand));
    }

    private static void LookAtSpread(OperationAnalysisContext at) => Check(at, WithoutConversion(((ISpreadOperation)at.Operation).Operand));

    private static void Check(OperationAnalysisContext at, IOperation what)
    {
        ITypeSymbol? type = what.Type;
        // The keys and the values of a hash table come in its order too.
        if (what is IPropertyReferenceOperation { Property.Name: "Keys" or "Values", Instance.Type: { } table }) type = table;
        if (type is not null && HashTables.Contains(NameOf(type)))
            at.ReportDiagnostic(Diagnostic.Create(NoHashOrder, what.Syntax.GetLocation(), what.Syntax.ToString()));
    }

    private static IOperation WithoutConversion(IOperation o) => o is IConversionOperation c ? WithoutConversion(c.Operand) : o;
    private static bool IsSequence(ITypeSymbol t) => t.OriginalDefinition.SpecialType is SpecialType.System_Collections_Generic_IEnumerable_T or SpecialType.System_Collections_IEnumerable;
    private static bool IsDecimal(ITypeSymbol t) => t.SpecialType is SpecialType.System_Double or SpecialType.System_Single or SpecialType.System_Decimal || NameOf(t) == "System.Half";
    private static bool Lies(string name, string within) => name == within || name.StartsWith(within + ".", StringComparison.Ordinal);
    private static void Report(SyntaxNodeAnalysisContext at, DiagnosticDescriptor rule, string what) => at.ReportDiagnostic(Diagnostic.Create(rule, at.Node.GetLocation(), what));

    private static string NameOf(ITypeSymbol type)
    {
        ITypeSymbol t = type.OriginalDefinition;
        string inside = t.ContainingType is { } outer ? NameOf(outer) : t.ContainingNamespace is { IsGlobalNamespace: false } ns ? ns.ToDisplayString() : "";
        return inside.Length == 0 ? t.MetadataName : inside + "." + t.MetadataName;
    }
}
