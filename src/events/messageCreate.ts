import { Message } from "discord.js";
import { trainingData, redisClient } from "@/global.js";

let lastAuthor : string = "";
let lastMessageTime : number = 0;

export default async function messageCreate(message: Message) {
    if (!message.reference) {
        if (lastAuthor === message.author.id && Date.now() - lastMessageTime < 15000) {
            trainingData.at(-1).reply += "\n" + message.content;
            lastMessageTime = Date.now();
            return;
        }
        return;
    }

    const reference = await message.fetchReference();

    if (reference.author.id === message.author.id) {
        return;
    }

    const refMemberAllow = await redisClient.exists("allowedTraining:" + reference.author.id);
    const memberAllow = await redisClient.exists("allowedTraining:" + message.author.id);

    if (!refMemberAllow || !memberAllow) {
        return;
    }

    if (reference.content === "" || message.content === "") {
        return;
    }

    trainingData.push({
        "message": reference.content,
        "reply": message.content
    });

    lastAuthor = message.author.id;
    lastMessageTime = Date.now();
};