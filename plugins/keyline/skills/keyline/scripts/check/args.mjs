/**
 * Command-line arguments for every Keyline command: the scripts in this
 * folder, the installer and guard in bin/, the CI script, and the browser
 * tools (which import it as `trykeyline/check/args`).
 *
 * A command names the options it takes, by their long names:
 *
 *   values     take one value: `--root dir` or `--root=dir`, split at the
 *              first `=` only, so a URL keeps its query
 *   lists      take one value each time, and may be given again: `--ignore a
 *              --ignore b` is ["a", "b"]; the list is empty when not given
 *   optional   may take a value: `--x=value`, or the next word when the
 *              option's test accepts it (`--baseline save`, never
 *              `--baseline src`); `true` when it takes none
 *   switches   take none: `true` when given
 *   aliases    other spellings: `{ t: "tool", agent: "tool" }` makes `-t`
 *              and `--agent` the same as `--tool`
 *
 * Anything else that starts with a dash is an error, so a typo (`--bsae`) is
 * never dropped in silence. `-h` and `--help` are always known. Words that
 * aren't options are kept, in order, in `_`. A value given as the next word
 * can't start with `--`: that's the next option, and the value is missing
 * (`--reason=--x` passes one that does).
 *
 * @param {string[]} argv
 * @param {{ values?: string[], lists?: string[], optional?: Record<string, (word: string) => boolean>, switches?: string[], aliases?: Record<string, string> }} [spec]
 * @returns {{ _: string[], help?: true, [option: string]: string | string[] | boolean | undefined } | { error: string }}
 */
export function parseArgs(argv, { values = [], lists = [], optional = {}, switches = [], aliases = {} } = {}) {
  const opts = { _: [] };
  for (const name of lists) opts[name] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      opts.help = true;
      continue;
    }
    if (!a.startsWith("-") || a === "-") {
      opts._.push(a);
      continue;
    }
    const eq = a.startsWith("--") ? a.indexOf("=") : -1;
    const written = eq > 0 ? a.slice(0, eq) : a;
    const inline = eq > 0 ? a.slice(eq + 1) : undefined;
    // `--name`, or a single letter: `-t`.
    const given = written.startsWith("--") ? written.slice(2) : /^-[a-z]$/i.test(written) ? written.slice(1) : null;
    const name = given === null ? null : (aliases[given] ?? given);

    if (switches.includes(name)) {
      if (inline !== undefined) return { error: `${written} takes no value` };
      opts[name] = true;
    } else if (values.includes(name) || lists.includes(name)) {
      const value = inline ?? argv[++i];
      if (value === undefined || value === "" || (inline === undefined && value.startsWith("--"))) return { error: `${written} needs a value` };
      if (lists.includes(name)) opts[name].push(value);
      else opts[name] = value;
    } else if (name !== null && Object.hasOwn(optional, name)) {
      const next = argv[i + 1];
      if (inline !== undefined) opts[name] = inline;
      else if (next !== undefined && optional[name](next)) opts[name] = argv[++i];
      else opts[name] = true;
    } else {
      return { error: `unknown option ${written}` };
    }
  }
  return opts;
}

/** Parse, or print why not and a pointer to --help. Returns null on a usage error (the caller exits 2). */
export function parseOrExplain(command, argv, spec) {
  const opts = parseArgs(argv, spec);
  if (!opts.error) return opts;
  console.error(`keyline ${command}: ${opts.error} (try --help)`);
  return null;
}

/** A comma-separated value, or several, as one list: `["a,b", " c"]` → `["a", "b", "c"]`. */
export function splitList(values) {
  return [values]
    .flat()
    .flatMap((v) => String(v ?? "").split(","))
    .map((s) => s.trim())
    .filter(Boolean);
}
