import { ChatInputCommandInteraction, CacheType, MessageFlags, FileUploadBuilder, LabelBuilder, ModalBuilder, SlashCommandBuilder, GuildMemberRoleManager, GuildMember, ContainerBuilder } from "discord.js";
import { guild, administratorRole, redisClient, warningChannel } from "@/global.js";

export default {
    "define": new SlashCommandBuilder()
        .setName("경고기록")
        .setDescription("유저의 경고 기록을 확인합니다.")
        .addUserOption(function(option) {
            return option.setName("유저")
                .setDescription("경고 기록을 확인할 유저")
                .setRequired(true);
        }),
    "callback": async function(interaction: ChatInputCommandInteraction<CacheType>) {
        const targetUser = interaction.options.getUser("유저");

        if (!targetUser) {
            await interaction.reply({
                "content": "오류로 인해 명령 인자가 제대로 전달되지 않았어요. 다시 시도해주실래요?",
                "flags": MessageFlags.Ephemeral
            });
            return;
        }

        const warningList = await redisClient.zRangeByScoreWithScores("warning:" + targetUser.id, Date.now(), "+inf");

        const container = new ContainerBuilder()
            .setAccentColor(0x0099ff)
            .addTextDisplayComponents(function(text) {
                return text.setContent("# <@" + targetUser.id + ">님의 경고 기록");
            })
            .addMediaGalleryComponents(function(mediaGallery) {
                return mediaGallery.addItems(function(galleryItem) {
                    return galleryItem.setURL(targetUser.avatarURL() || "https://cdn.discordapp.com/avatars/1553744240951955456/850ed3f0617dfccc873833419c92bf44.webp")
                });
            })
            .addTextDisplayComponents(function(text) {
                return text.setContent("누적 경고 " + warningList.length + "개");
            });
        
        if (warningList.length === 0) {
            await interaction.reply({
                "components": [ container ],
                "flags": MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        let warningGrantedAtOnce = 0;
        let warningTime = warningList[0].score;

        warningList.forEach(function(warning) {
            if (warningTime != warning.score) {
                container.addTextDisplayComponents(function(text) {
                    return text.setContent("-# 경고 " + warningGrantedAtOnce + "개 (만료: " + new Date(warningTime).toLocaleString() + ")");
                });

                warningGrantedAtOnce = 0;
                warningTime = warning.score;
            }

            warningGrantedAtOnce++;
        });

        container.addTextDisplayComponents(function(text) {
            return text.setContent("-# 경고 " + warningGrantedAtOnce + "개 (만료: " + new Date(warningTime).toLocaleString() + ")");
        });

        await interaction.reply({
            "components": [ container ],
            "flags":  MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
        });
    }
};