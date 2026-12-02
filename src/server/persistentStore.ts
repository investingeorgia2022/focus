import fs from 'node:fs';
import path from 'node:path';

export interface JsonFileDatabase<TState> {
  read(): TState;
  update<TResult>(mutator: (draft: TState) => TResult): TResult;
}

export function createJsonFileDatabase<TState>(
  dbFilePath: string,
  createInitialState: () => TState
): JsonFileDatabase<TState> {
  const resolvedPath = path.resolve(dbFilePath);
  const parentDir = path.dirname(resolvedPath);
  fs.mkdirSync(parentDir, { recursive: true });

  let state: TState;
  if (fs.existsSync(resolvedPath)) {
    try {
      const raw = fs.readFileSync(resolvedPath, 'utf8');
      state = JSON.parse(raw) as TState;
    } catch {
      state = createInitialState();
      fs.writeFileSync(resolvedPath, JSON.stringify(state, null, 2), 'utf8');
    }
  } else {
    state = createInitialState();
    fs.writeFileSync(resolvedPath, JSON.stringify(state, null, 2), 'utf8');
  }

  const persist = (nextState: TState) => {
    const tmpPath = `${resolvedPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf8');
    fs.renameSync(tmpPath, resolvedPath);
  };

  return {
    read: () => state,
    update: <TResult>(mutator: (draft: TState) => TResult): TResult => {
      const result = mutator(state);
      persist(state);
      return result;
    },
  };
}
