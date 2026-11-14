import { Client, Guild, Role, TextChannel } from "discord.js";
import { createClient } from "redis";

export const redisClient = createClient({
    "url": process.env.REDIS_URL
});

export let botClient : Client;
export let guild : Guild;
export let requestChannel : TextChannel;
export let welcomeChannel: TextChannel;
export let moderationTeamRole : Role;

export async function prepare(client : Client) {
    await redisClient.connect();
    await redisClient.set("dummy_value", Math.ceil(Math.random() * 500)); // to prevent redis db from being deleted

    if (!process.env.REQUEST_CHANNEL_ID || !process.env.GUILD_ID || !process.env.MODERATION_TEAM_ID || !process.env.WELCOME_CHANNEL_ID) {
        console.log("[zet-bot] 환경 변수가 제대로 설정되었는지 확인하여 주십시오.");
        process.exit(1);
    }

    botClient = client;

    guild = await client.guilds.fetch(process.env.GUILD_ID) as Guild;
    requestChannel = await client.channels.fetch(process.env.REQUEST_CHANNEL_ID) as TextChannel;
    welcomeChannel = await client.channels.fetch(process.env.WELCOME_CHANNEL_ID) as TextChannel;
    moderationTeamRole = await guild.roles.fetch(process.env.MODERATION_TEAM_ID) as Role;

    await guild.members.fetch();
}