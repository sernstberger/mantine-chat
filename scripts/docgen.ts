import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'path';

const getComponentPath = (componentPath: string) =>
  path.join(process.cwd(), 'package/src', componentPath);

// Every package/src/<Name>/<Name>.tsx and its compound parts in <Name><Part>.tsx
const componentsPaths = fs
  .readdirSync(path.join(process.cwd(), 'package/src'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((entry) =>
    fs
      .readdirSync(getComponentPath(entry.name))
      .filter((file) => new RegExp(`^${entry.name}([A-Z][A-Za-z]*)?\\.tsx$`).test(file))
      .map((file) => getComponentPath(`${entry.name}/${file}`))
  );

async function main() {
  // react-docgen-typescript names every component of a file after the first factory in it (the
  // displayName literal it reads), then drops the rest as duplicates: Message.tsx documents only
  // MessageAvatar, MessagesShell.tsx only MessagesShellList. mantine-docgen-script does not expose
  // the parser options, so give the parser the export name as the component name, before the
  // script loads it. The script is loaded with require so that it gets the swapped module: an
  // import() of its ESM build reads the original.
  const nodeRequire = createRequire(path.join(process.cwd(), 'package.json'));
  const modulePath = nodeRequire.resolve('react-docgen-typescript');
  const original = nodeRequire(modulePath);

  // The exports of the package are read-only getters, so swap the cached module instead
  nodeRequire.cache[modulePath]!.exports = {
    ...original,
    withCustomConfig: (tsconfigPath: string, parserOptions: object) =>
      original.withCustomConfig(tsconfigPath, {
        ...parserOptions,
        componentNameResolver: (exp: { escapedName: string }) => exp.escapedName,
      }),
  };

  const { generateDeclarations } = nodeRequire('mantine-docgen-script');

  await generateDeclarations({
    componentsPaths,
    tsConfigPath: path.join(process.cwd(), 'tsconfig.json'),
    outputPath: path.join(process.cwd(), 'docs'),
  });
}

main();
