import zetaCommand from "./zeta.js";
import verifyCommand from "./verify.js";
import warnCommand from "./warn.js";
import checkWarnCommand from "./checkWarn.js";

export let guildCommands: Record<string, Command> = {
    "제타": zetaCommand,
    "경고": warnCommand,
    "경고기록": checkWarnCommand
};

export let dmCommands: Record<string, Command> = {
    "인증": verifyCommand
};