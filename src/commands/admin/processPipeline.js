const { SlashCommandBuilder } = require("discord.js");
const path = require("node:path");
const { processPipelineThreads } = require(path.join(
  __dirname,
  "../../pipelineProcessor.js"
));

module.exports = {
  data: new SlashCommandBuilder()
    .setName("processpipeline")
    .setDescription("Manually trigger pipeline thread processing (Admin only)"),

  async execute(interaction) {
    // Check if user has admin permissions
    if (!interaction.member.permissions.has("Administrator")) {
      await interaction.reply({
        content: "You need Administrator permissions to use this command.",
        ephemeral: true,
      });
      return;
    }

    await interaction.reply({
      content: "Processing pipeline threads... This may take a moment.",
      ephemeral: true,
    });

    try {
      await processPipelineThreads(interaction.client);
      await interaction.editReply({
        content: "Pipeline processing completed successfully!",
        ephemeral: true,
      });
    } catch (error) {
      console.error("Error in manual pipeline processing:", error);
      await interaction.editReply({
        content:
          "Error processing pipeline threads. Check console for details.",
        ephemeral: true,
      });
    }
  },
};
