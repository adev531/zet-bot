import { ChatInputCommandInteraction, CacheType, MessageFlags, FileUploadBuilder, LabelBuilder, ModalBuilder, SlashCommandBuilder, GuildMemberRoleManager, GuildMember, PermissionsBitField } from "discord.js";
import { guild, administratorRole, redisClient, warningChannel } from "@/global.js";

export default {
    "define": new SlashCommandBuilder()
        .setName("경고")
        .setDescription("유저를 경고합니다.")
        .addUserOption(function(option) {
            return option.setName("유저")
                .setDescription("경고할 유저")
                .setRequired(true);
        })
        .addNumberOption(function(option) {
            return option.setName("경고수")
                .setDescription("경고의 갯수")
                .setRequired(true);
        })
        .addStringOption(function(option) {
            return option.setName("경고사유")
                .setDescription("경고하는 사유 (예: 규칙 5번 위반)")
                .setRequired(true);
        })
        .addAttachmentOption(function(option) {
            return option.setName("경고근거")
                .setDescription("경고의 근거 이미지")
                .addFileTypes("image")
                .setRequired(true);
        }),
    "callback": async function(interaction: ChatInputCommandInteraction<CacheType>) {
        const roles = (await guild.members.fetch(interaction.user.id)).roles;

        if (roles.highest.comparePositionTo(administratorRole) < 0) {
            await interaction.reply("관리자만 실행 가능한 명령어입니다.");
            return;
        }

        const targetUser = interaction.options.getUser("유저");
        const warningToAdd = interaction.options.getNumber("경고수");
        const warningReason = interaction.options.getString("경고사유");
        const warningGrund = interaction.options.getAttachment("경고근거");

        if (!targetUser || !warningToAdd || !warningReason || !warningGrund) {
            await interaction.reply({
                "content": "오류로 인해 명령 인자가 제대로 전달되지 않았어요. 다시 시도해주실래요?",
                "flags": MessageFlags.Ephemeral
            });
            return;
        }

        const prevWarningCount = await redisClient.zCount("warning:" + targetUser.id, Date.now(), "+inf");

        const grantTime = new Date();
        const expireTime = new Date(grantTime.getTime() + 30 * 24 * 60 * 60 * 1000);
        const newWarningId = await redisClient.zCount("warning:" + targetUser.id, "-inf", "+inf");

        for (let i = 0; i < warningToAdd; i++) {
            await redisClient.zAdd("warning:" + targetUser.id, {
                "value": "warning:" + (newWarningId + i),
                "score": expireTime.getTime()
            });
        }

        await warningChannel.send({
            "content": "<\\@" + targetUser.id + "> 경고 " + warningToAdd + "개 (" + warningReason + ")\n\n부여: " + grantTime.toLocaleString() + "\n만료: " + expireTime.toLocaleString(),
            "files": [
                {
                    "attachment": warningGrund.url,
                    "name": warningGrund.name
                }
            ]
        });

        const newWarningCount = prevWarningCount + warningToAdd;
        const targetMember = guild.members.cache.find(function(member) {
            return member.id == targetUser.id;
        });

        if (!targetMember) {
            await interaction.reply({
                "content": "오류로 인해 자동 처벌에 실패했어요. 수동으로 처벌해주실래요?",
                "flags": MessageFlags.Ephemeral
            });
            return;
        }

        const timeoutLevels = [
            {
                "warningCount": 25,
                "timeoutDuration": 14 * 24 * 60 * 60 * 1000
            },
            {
                "warningCount": 20,
                "timeoutDuration": 7 * 24 * 60 * 60 * 1000
            },
            {
                "warningCount": 15,
                "timeoutDuration": 3 * 24 * 60 * 60 * 1000
            },
            {
                "warningCount": 10,
                "timeoutDuration": 24 * 60 * 60 * 1000
            },
            {
                "warningCount": 5,
                "timeoutDuration": 5 * 60 * 1000
            }
        ];

        try {
            for (let i = 0; i < timeoutLevels.length; i++) {
                const level = timeoutLevels[i];

                if (prevWarningCount < level.warningCount && newWarningCount > level.warningCount - 1) {
                    const memberRoles = targetMember.roles.cache.clone();

                    await Promise.all(memberRoles.map(async function(role) {
                        if (role.permissions.has(PermissionsBitField.Flags.Administrator)) {
                            await targetMember.roles.remove(role);
                            i--;
                        }
                    }));

                    await targetMember.timeout(level.timeoutDuration, "경고 " + level.warningCount + "개 달성");
                    break;
                }
            }
        }
        catch { } // 서버 소유자 등 특수한 경우
        
        if (newWarningCount > 29) {
            await interaction.reply({
                "content": "<@" + targetUser.id + ">님의 누적 경고가 30개를 초과하여 추방해야 해요. 관리진 검토 이후 추방해주세요.",
                "flags": MessageFlags.Ephemeral
            });
            return;
        }

        await interaction.reply({
            "content": "유저 경고를 완료했어요.",
            "flags": MessageFlags.Ephemeral
        });
    }
};