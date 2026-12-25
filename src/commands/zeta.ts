import { ChatInputCommandInteraction, CacheType, MessageFlags, ContainerComponentData, ActionRowData, FileUploadBuilder, LabelBuilder, ModalBuilder, SlashCommandBuilder } from "discord.js";
import { redisClient } from "@/global.js";

export default {
    "define": new SlashCommandBuilder()
        .setName("제타")
        .setDescription("유저의 제타 핸들을 확인합니다.")
        .addUserOption(function(option) {
            return option.setName("유저")
                .setDescription("확인할 유저")
                .setRequired(true);
        }),
    "callback": async function(interaction: ChatInputCommandInteraction<CacheType>) {
        const user = interaction.options.getUser("유저");

        if (!user) {
            await interaction.reply({
                "content": "오류로 인해 명령 인자가 제대로 전달되지 않았어요. 다시 시도해주실래요?",
                "flags": MessageFlags.Ephemeral
            });
            return;
        }

        const zetaHandle = await redisClient.get("zetaHandle:" + user.id);

        if (!zetaHandle) {
            await interaction.reply({
                "content": "<@" + user.id + ">님은 미인증 상태입니다.",
                "flags": MessageFlags.Ephemeral
            });
        }
        else if (zetaHandle === "no_zeta") {
            await interaction.reply({
                "content": "<@" + user.id + ">님은 제타 계정이 없습니다.",
                "flags": MessageFlags.Ephemeral
            });
        }
        else {
            await interaction.reply({
                "content": "<@" + user.id + ">님의 제타 핸들은 `" + zetaHandle + "`입니다.",
                "flags": MessageFlags.Ephemeral
            });
        }
    }
};