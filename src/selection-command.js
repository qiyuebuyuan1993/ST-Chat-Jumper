import { T as __xT, R as __xR } from "./textTable.js?v=4.5.1";
const command = 'stcj-replace-selection';
const registered = new WeakSet();
const pending = new WeakMap();
function register(ctx) {
    const parser = ctx.SlashCommandParser;
    if (registered.has(parser))
        return;
    if (!parser?.addCommandObject || parser.commands?.[command])
        throw new Error(__xT("m388kYz5FoSFOeRxuDOla2Nc-VKJRPc3"));
    parser.addCommandObject(ctx.SlashCommand.fromProps({
        name: command,
        helpString: __xT("m1sYFalVnOT7YfScoqmn5WVUzz4MXlg1wZ5-0kZTrrHfO9XaIw1jpcWo3a5-9E3M0C4u1xf55h24IogpA933cqK562O5nSDYfms_gj8yrAEKrnUjhGbGeuZUVuA5gX-NI93S6kclKsmMqA6EM4C3VqZsS62apdc3zt-EGH9XxWw"),
        unnamedArgumentList: [ctx.SlashCommandArgument.fromProps({
                description: __xT("Dkfm4mP5JqPRtvQAM1QjbXnfjLsgGiBZxYrL0etf-ce1Gjmg"), typeList: [ctx.ARGUMENT_TYPE.STRING], isRequired: true,
            })],
        callback: async ({ _abortController }, value) => {
            const apply = pending.get(_abortController);
            if (!apply)
                throw new Error(__xT("R7t47T_wNlssaExXFc3IGVVu0roZiZfbBOm9pUQjzynVX4f_fesNEdiRBedMPVwWMz1FpWysxbq"));
            pending.delete(_abortController);
            const parts = String(value).trim().split(/\s+/);
            if (parts.length < 2 || parts.length > 10 || parts.some(part => !__xR("Y06gOG8VuKEaXqrH24ZtPLScRIa1lwSxFKW-IecMnWZqBqZRBhGyyriSBy2Q7U", "").test(part))) {
                throw new Error(__xT("T4meD-DaIulsqZeZm-RRveqp8-95N1GD39ZptiN-BQhAZuR_h2aw2QgI5TD9Ua"));
            }
            const replacement = parts.pop();
            await apply(parts, replacement);
            return '';
        },
    }));
    registered.add(parser);
}
export async function runSelectionCommand(ctx, script, { selectionInfo, replaceSelection } = {}) {
    if (!selectionInfo || selectionInfo.selectionCtx === null || !replaceSelection)
        throw new Error(__xT("Xj9hNAFalIAQwIuJdKh9YRsjwp5kXoCOvvyC4fWL_ull98XpzmB"));
    if (!__xR("om2ReLnyyKEkoiqFivUESZixLuDWAVnQ_8hjscWdyZ_xew8lSc2UCePeXWgVjIF1VjfcxUEAlQ4zt9i1QpRCtRaZRCHqcaaOgRh5D3FwHzlNwZxiShrGCazPyNa9xOUf", "").test(script))
        throw new Error(__xT("BVXBtX2x7IR2Cr3UZTAMXMMHokotBsXEsGZ08R6sWU-Faw"));
    register(ctx);
    const abortController = new AbortController();
    pending.set(abortController, (patterns, replacement) => replaceSelection(selectionInfo, patterns, replacement));
    try {
        return await ctx.executeSlashCommandsWithOptions(script, { handleParserErrors: false, abortController });
    }
    finally {
        pending.delete(abortController);
    }
}
