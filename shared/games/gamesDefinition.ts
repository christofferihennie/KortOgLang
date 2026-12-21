export type RoundDefinition = {
  label: string;
  description?: string;
};

export type PlayerComparator = (a: any, b: any) => number;

export type GameDefinition = {
  name: string;
  description: string;
  rounds: readonly RoundDefinition[];
  comparePlayers: PlayerComparator;
};

