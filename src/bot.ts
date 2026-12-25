import { Client, Events, GatewayIntentBits, Routes, ActivityType } from "discord.js";
import { prepare, trainingData } from "@/global.js";
import { guildCommands, dmCommands } from "@/commands/index.js"; 
import { writeFileSync } from "fs";
import guildMemberAdd from "@/events/guildMemberAdd.js";
import messageCreate from "@/events/messageCreate.js";
import interactionCreate from "./events/interactionCreate.js";

if (!process.env.TOKEN) {
    console.log("[zet-bot] TOKEN 환경 변수가 없습니다.");
    process.exit(1);
}

const client = new Client({
    "intents": [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const rest = client.rest;

client.once(Events.ClientReady, async(readyClient) => {
	console.log(`[zet-bot] ${readyClient.user.tag}으로 로그인되었습니다!`);

    await prepare(readyClient);

    if (!process.env.APPLICATION_ID || !process.env.GUILD_ID) {
        console.log("[zet-bot] APPLICATION_ID 및 GUILD_ID 환경 변수가 제대로 설정되었는지 확인하여 주십시오.");
        return;
    }

    try {
        const guildCommandDefines = Object.values(guildCommands).map(function(command) { return command.define; });
        const dmCommandDefines = Object.values(dmCommands).map(function(command) { return command.define; });

        rest.put(Routes.applicationGuildCommands(process.env.APPLICATION_ID, process.env.GUILD_ID), {
            "body": guildCommandDefines
        });

        rest.put(Routes.applicationCommands(process.env.APPLICATION_ID), {
            "body": dmCommandDefines
        });
        
        console.log("[zet-bot] 명령어가 등록되었습니다.");
    } catch (e) {
        console.log("[zet-bot] 오류가 발생했습니다. 문의하여 주십시오.");
        console.log(e);

        process.exit(1);
    }

    readyClient.user.setPresence({
        "activities": [
            {
                "type": ActivityType.Playing,
                "name": "제타 피드 스크롤 중",
                "state": "시뮬레이터를 찾길 바라며",
            }
        ],
        "status": "dnd"
    });
});

client.on(Events.GuildMemberAdd, guildMemberAdd);
client.on(Events.MessageCreate, messageCreate);
client.on(Events.InteractionCreate, interactionCreate);

setInterval(function() {
    writeFileSync("training_data.json", JSON.stringify(trainingData));
    console.log("[zet-bot] 자동으로 훈련용 데이터 저장이 완료되었습니다.");
}, 3 * 60 * 1000);

client.login(process.env.TOKEN);