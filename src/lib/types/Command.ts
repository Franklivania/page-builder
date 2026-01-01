export interface Command {
  execute(): Command;
  inverse(): Command;
}

