import { Interaction, LabelBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from "discord.js";
import { modalHandlers } from "@/modalHandlers/index.js";
import { dmCommands, guildCommands } from "@/commands/index.js";

export let lastAuthor : string = "";
export let lastMessageTime : number = 0;

export default async function interactionCreate(interaction: Interaction) {
    if (interaction.isModalSubmit()) {
        if (modalHandlers[interaction.customId]) {
            modalHandlers[interaction.customId](interaction);
        }
    }
    else if (interaction.isButton()) {
        switch (interaction.customId) {
            case "completeVerification":
            {
                const msgIdInput = new TextInputBuilder()
                    .setCustomId("messageId")
                    .setStyle(TextInputStyle.Short)
                    .setValue(interaction.message.id)
                    .setRequired(true);
                const idInputLabel = new LabelBuilder()
                    .setLabel("메시지 ID")
                    .setDescription("인증 완료에 필요한 정보에요. 수정하시면 제대로 작동하지 않아요!")
                    .setTextInputComponent(msgIdInput);

                const handleInput = new TextInputBuilder()
                    .setCustomId("zetaHandle")
                    .setStyle(TextInputStyle.Short)
                    .setPlaceholder("@핸들")
                    .setValue("@")
                    .setRequired(true);
                const handleInputLabel = new LabelBuilder()
                    .setLabel("제타 핸들")
                    .setDescription("해당 유저의 제타 핸들을 입력해 주세요.")
                    .setTextInputComponent(handleInput);

                const completeVerificationModal = new ModalBuilder()
                    .setCustomId("completeVerificationModal")
                    .setTitle("인증 완료하기")
                    .addLabelComponents(idInputLabel, handleInputLabel);
                
                await interaction.showModal(completeVerificationModal);
                break;
            }
            case "denyVerification":
            {
                const msgIdInput = new TextInputBuilder()
                    .setCustomId("messageId")
                    .setStyle(TextInputStyle.Short)
                    .setValue(interaction.message.id)
                    .setRequired(true);
                const idInputLabel = new LabelBuilder()
                    .setLabel("메시지 ID")
                    .setDescription("인증 거부에 필요한 정보에요. 수정하시면 제대로 작동하지 않아요!")
                    .setTextInputComponent(msgIdInput);

                const reasonInput = new TextInputBuilder()
                    .setCustomId("reason")
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);
                const reasonInputLabel = new LabelBuilder()
                    .setLabel("사유")
                    .setDescription("요청 거부의 사유를 입력해 주세요.")
                    .setTextInputComponent(reasonInput);

                const completeVerificationModal = new ModalBuilder()
                    .setCustomId("denyVerificationModal")
                    .setTitle("인증 거부하기")
                    .addLabelComponents(idInputLabel, reasonInputLabel);
                
                await interaction.showModal(completeVerificationModal);
            }
        }
    }
    else if (interaction.isChatInputCommand()){
        if (guildCommands[interaction.commandName]) {
            guildCommands[interaction.commandName].callback(interaction);
        }
        else if (dmCommands[interaction.commandName]) {
            if (interaction.inGuild()) {
                await interaction.reply("해당 명령어는 DM에서 실행하셔야 합니다.");
                return;
            }

            dmCommands[interaction.commandName].callback(interaction);
        }
    }
};