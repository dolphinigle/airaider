using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;
namespace Misfits.Analyzer;

/// <summary>Refuses what stands in a project's forbidden.txt, also where it is not written out: a var, a product, a call's result.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class ForbiddenNames : DiagnosticAnalyzer
{
    private static readonly DiagnosticDescriptor Rule = new("MF001", "Forbidden here", "{0} is forbidden here: {1}", "Misfits", DiagnosticSeverity.Error, true);
    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics { get; } = [Rule];

    public override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterCompilationStartAction(start =>
        {
            if (start.Options.AdditionalFiles.FirstOrDefault(f => Path.GetFileName(f.Path) == "forbidden.txt") is not { } file) return;
            ImmutableDictionary<string, string> why = Parse(file.GetText(start.CancellationToken)!.ToString());
            start.RegisterSyntaxNodeAction(node => Look(node, why),
                SyntaxKind.PredefinedType, SyntaxKind.IdentifierName, SyntaxKind.GenericName, SyntaxKind.NumericLiteralExpression, SyntaxKind.CollectionExpression);
        });
    }

    private static ImmutableDictionary<string, string> Parse(string text) =>
        text.Split('\n').Where(line => line.Contains('|')).Select(line => line.Split('|')).ToImmutableDictionary(row => row[0].Trim(), row => row[1].Trim());

    private static void Look(SyntaxNodeAnalysisContext at, ImmutableDictionary<string, string> why)
    {
        ISymbol? named = at.SemanticModel.GetSymbolInfo(at.Node).Symbol;
        ITypeSymbol? ofType = at.Node is ExpressionSyntax e ? at.SemanticModel.GetTypeInfo(e).Type : null;
        ITypeSymbol? returned = (named as IMethodSymbol)?.ReturnType;
        foreach (ITypeSymbol? type in new[] { named as ITypeSymbol, named?.ContainingType, ofType, returned })
        {
            if (type is null || Reason(type.OriginalDefinition, why) is not { } reason) continue;
            at.ReportDiagnostic(Diagnostic.Create(Rule, at.Node.GetLocation(), type.Name, reason));
            return;
        }
    }

    private static string? Reason(ITypeSymbol type, ImmutableDictionary<string, string> why)
    {
        string space = type.ContainingNamespace?.ToDisplayString() ?? "";
        if (why.TryGetValue($"{space}.{type.Name}", out string? reason)) return reason;
        for (; space.Length > 0; space = space.Contains('.') ? space.Substring(0, space.LastIndexOf('.')) : "")
            if (why.TryGetValue(space + ".", out reason)) return reason;
        return null;
    }
}
